export type { DateInputPart, DateInputProps, DateInputSize } from './date-input-types'
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type ChangeEvent,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'
import { getLocale, useTranslate } from '../../i18n'
import { calendarDays } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { compare, toISO, today, type YMD } from '../../internal/date'
import { useFieldControl } from '../../internal/field-context'
import { useMergedRef } from '../../internal/form-helpers'
import { useIme } from '../../internal/ime'
import { renderIcon } from '../../internal/render-icon'
import { useControllableState } from '../../internal/use-controllable'
import { AFFIX, TEXT_INNER, textWrapClasses } from '../input/text-control'
import { Calendar } from './Calendar'
import { CalendarFooter } from './CalendarFooter'
import { ANCHOR, ICON_BUTTON, POPUP, ROOT } from './date-input-classes'
import {
  clampMonthCount,
  formatDayFull,
  isDayDisabled,
  parseBounds,
  parseText,
  placeholderPattern,
  validateDraft,
  type DateMode,
  type Draft,
} from './date-input-model'
import type { DateInputProps } from './date-input-types'
import { TimeFields, type TimeWhich } from './TimeFields'
import { useCalendar } from './use-calendar'
import { useDateForm } from './use-date-form'
import { useDateValue } from './use-date-value'

/** anchor-name に使える識別子にする（useId の記号を落とす） */
const toAnchorName = (id: string) => `--jb-date-input-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`

function isPopoverOpen(el: HTMLElement): boolean {
  try {
    return el.matches(':popover-open')
  } catch {
    return false
  }
}

/**
 * 日付・日時・期間の入力。テキスト欄に入力するか、カレンダー（と時刻の欄）から選ぶ。
 *
 * | 使い方 | 値の書式 | 例 |
 * | --- | --- | --- |
 * | 日付（既定） | `YYYY-MM-DD` | `2026-09-29` |
 * | 日付と時刻（`time`） | `YYYY-MM-DDTHH:mm` | `2026-09-29T14:30` |
 * | 期間（`range`） | `開始/終了` | `2026-09-01/2026-09-10` |
 * | 期間と時刻（`range time`） | `開始/終了` | `2026-09-01T09:00/2026-09-10T18:30` |
 *
 * - 表示と入力は言語の書式（日本語なら `2026/09/29 14:30`、期間は `2026/09/01 〜 2026/09/10`）。
 *   `2026/9/29`・`2026年9月29日`・`20260929`・`14時30分`・全角の数字でも入力でき、blur / Enter で整える。
 * - 期間は 1 回目のクリックで開始日、2 回目で終了日（逆順なら入れ替える）。開始と終了がそろうまで値は空。
 * - カレンダーは WAI-ARIA の date picker dialog（矢印・PageUp / PageDown（Shift で年）・Home / End）。
 * - 日付だけの選択はクリックで閉じる。時刻を伴うときは開いたままで、「完了」か Esc で閉じる。
 * - フォームには、名前付きの hidden input（ISO の値）で参加する。検証（必須・書式・期間・min / max）は、
 *   視覚的に隠した要素の setCustomValidity で行い、Field の中では触れた後にメッセージを表示する。
 * - `className`・`style` は root に、ほかの props（`ref` を含む）は入力欄の `<input>` に渡る。
 *
 * 状態は root の data 属性で CSS から選べる: `data-open` / `data-invalid` / `data-disabled` / `data-readonly`。
 *
 * @cssprop [--jimble-input-radius] / [--jimble-input-height] / [--jimble-input-width] / [--jimble-input-ring] - 入力欄（Input と共通）
 * @cssprop [--jimble-icon-button-hover-bg] / [--jimble-icon-button-hover-fg] - アイコンだけの小さなボタンの hover の色
 * @cssprop [--jimble-date-input-popup-radius] - カレンダーの角丸
 */
export function DateInput(props: DateInputProps) {
  const {
    value: valueProp,
    defaultValue = '',
    onValueChange,
    onValueCommit,
    name,
    form,
    min,
    max,
    range = false,
    time = false,
    pickerOnly = false,
    months,
    minuteStep = 1,
    firstDayOfWeek = 0,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    size = 'md',
    invalid: invalidProp,
    classNames,
    className,
    style,
    id: idProp,
    ref,
    placeholder,
    disabled = false,
    readOnly = false,
    required,
    onKeyDown,
    onBlur,
    onClick,
    onPointerDown,
    'aria-describedby': ariaDescribedBy,
    ...rest
  } = props
  const t = useTranslate()
  const ime = useIme()
  const locale = getLocale()
  const uid = useId()
  const mode = useMemo<DateMode>(() => ({ range, time }), [range, time])
  const bounds = useMemo(() => parseBounds(min, max), [min, max])
  const monthCount = clampMonthCount(months)
  const fieldCtl = useFieldControl({ id: idProp, required, describedBy: ariaDescribedBy, invalid: invalidProp })

  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const carrierRef = useRef<HTMLSelectElement>(null)
  const mergedInputRef = useMergedRef(inputRef, ref)
  const wasOpenOnPointerDown = useRef(false)
  const openedByUs = useRef(false)

  const dv = useDateValue({ value: valueProp, defaultValue, onValueChange, onValueCommit, mode, locale })
  const { draft, draftRef } = dv
  const cal = useCalendar({ bounds, monthCount, firstDayOfWeek })

  const [open, setOpenState] = useControllableState(openProp, defaultOpen, onOpenChange)
  const openRef = useRef(open)
  openRef.current = open
  const changeOpen = useCallback(
    (next: boolean) => {
      if (openRef.current === next) return
      openRef.current = next
      setOpenState(next)
    },
    [setOpenState],
  )

  // ---- 開閉 -----------------------------------------------------------------------------------
  const openCalendar = (focusDay = true) => {
    cal.reset(draftRef.current.start, focusDay)
    openedByUs.current = true
    changeOpen(true)
  }

  /** 入力欄へフォーカスを戻して閉じる。描画を待たず同期的に隠す */
  const closeToInput = () => {
    inputRef.current?.focus()
    const popup = popupRef.current
    openRef.current = false
    if (popup && isPopoverOpen(popup)) popup.hidePopover()
    setOpenState(false)
  }

  useLayoutEffect(() => {
    const popup = popupRef.current
    if (!popup) return
    const shown = isPopoverOpen(popup)
    if (open && !shown) {
      // 親が open を true にしたとき（openCalendar を通らない）も、表示を選択中の日に合わせる
      if (!openedByUs.current) cal.reset(draftRef.current.start, true)
      openedByUs.current = false
      popup.showPopover()
    } else if (!open && shown) popup.hidePopover()
    // 開閉が変わったときだけ同期する
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // 移動先の日へフォーカスする（描画の後）
  useLayoutEffect(() => {
    const day = cal.focusRequest.current
    if (!day || !openRef.current) return
    const el = popupRef.current?.querySelector<HTMLElement>(`[data-date="${toISO(day)}"]`)
    if (!el) return
    cal.focusRequest.current = null
    el.focus()
  })

  // 外側クリック・Esc などの light dismiss を状態へ反映する。選びかけの期間は捨て、値が変わっていれば確定する
  const onClosed = useRef(() => {})
  onClosed.current = () => {
    cal.setPending(null)
    cal.setHoverDay(null)
    dv.settle()
  }
  useEffect(() => {
    const popup = popupRef.current
    if (!popup) return
    const onToggle = (event: Event) => {
      const isOpen = (event as ToggleEvent).newState === 'open'
      if (!isOpen) {
        if (popup.contains(document.activeElement)) inputRef.current?.focus()
        onClosed.current()
      }
      changeOpen(isOpen)
    }
    popup.addEventListener('toggle', onToggle)
    return () => popup.removeEventListener('toggle', onToggle)
  }, [changeOpen])

  useEffect(() => {
    if ((disabled || readOnly) && openRef.current) closeToInput()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled, readOnly])

  // ---- 選択 -----------------------------------------------------------------------------------
  const setDates = (start: YMD | null, end: YMD | null) => {
    dv.apply({ ...draftRef.current, start, end })
    dv.commit()
  }

  const selectDay = (day: YMD) => {
    if (isDayDisabled(day, bounds)) return
    cal.setFocusDay(day)
    if (!range) {
      setDates(day, null)
      if (!time) closeToInput()
      return
    }
    const first = cal.pending
    if (!first) {
      cal.setPending(day)
      cal.setHoverDay(day)
      cal.announce(`${formatDayFull(day, locale)} (${t('date.rangeStartDay')})。${t('date.pickEnd')}`)
      return
    }
    cal.setPending(null)
    cal.setHoverDay(null)
    const [s, e] = compare(day, first) < 0 ? [day, first] : [first, day]
    setDates(s, e)
    cal.announce(t('date.rangeSelected', { start: formatDayFull(s, locale), end: formatDayFull(e, locale) }))
    if (!time) closeToInput()
  }

  const clear = () => {
    cal.setPending(null)
    setDates(null, null)
    closeToInput()
  }

  const handleTimeChange = (which: TimeWhich, next: Draft['tStart']) => {
    dv.apply(which === 'start' ? { ...draftRef.current, tStart: next } : { ...draftRef.current, tEnd: next })
  }

  // ---- 入力欄 ---------------------------------------------------------------------------------
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const text = event.currentTarget.value
    const next = parseText(text, locale, mode, draftRef.current)
    cal.setPending(null)
    dv.apply(next, text)
    // カレンダーを開いたまま入力しているとき、解釈できた日に表示を合わせる
    if (openRef.current && next.start) cal.showDay(next.start)
  }

  const editable = !disabled && !readOnly
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (ime.isComposing(event)) {
      // 変換確定の Enter で、フォームを暗黙に送信しない
      if (event.key === 'Enter') event.preventDefault()
      return
    }
    if (event.key === 'ArrowDown' && !event.ctrlKey && !event.metaKey && editable) {
      event.preventDefault()
      dv.settle()
      openCalendar()
      return
    }
    if (event.key === 'Escape' && openRef.current) {
      event.preventDefault()
      closeToInput()
      return
    }
    if (pickerOnly && editable) {
      if (event.key === ' ') {
        event.preventDefault()
        openCalendar()
        return
      }
      if (event.key === 'Backspace' || event.key === 'Delete') {
        event.preventDefault()
        if (draftRef.current.start || draftRef.current.end) {
          cal.setPending(null)
          setDates(null, null)
        }
        return
      }
    }
    if (event.key === 'Enter') dv.settle()
  }

  const handleInputClick = (event: MouseEvent<HTMLInputElement>) => {
    onClick?.(event)
    const wasOpen = wasOpenOnPointerDown.current
    wasOpenOnPointerDown.current = false
    // 通常の入力では、クリックは文字の位置決めなので開かない
    if (!pickerOnly || wasOpen || !editable) return
    dv.settle()
    openCalendar(false)
  }

  const handleButtonClick = () => {
    const wasOpen = wasOpenOnPointerDown.current
    wasOpenOnPointerDown.current = false
    if (wasOpen || !editable) return
    dv.settle()
    openCalendar()
  }

  const handlePopupKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape' || ime.isComposing(event)) return
    event.preventDefault()
    closeToInput()
  }

  const handleGridKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (cal.handleNavKey(event)) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      selectDay(cal.focusDay)
    }
  }

  // ---- 検証とフォーム -------------------------------------------------------------------------
  const isRequired = fieldCtl.controlProps.required ?? false
  const ownMessage = validateDraft({ text: dv.text, draft, mode, required: isRequired, bounds, locale }, t)
  const { touchNow, handleCarrierInvalid } = useDateForm({
    fieldCtl,
    carrierRef,
    ownMessage,
    value: dv.value,
    defaultValue,
    form,
    reset: dv.reset,
  })

  // フォーカスが部品の外へ出たら「触れた」（カレンダーは root の中なので、開いている間は含まない）
  const handleRootBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    touchNow()
  }

  // ---- 描画 -----------------------------------------------------------------------------------
  const invalid = fieldCtl.invalid
  const now = today()
  const rootStyle = { ...style, '--_anchor': toAnchorName(uid) } as CSSProperties
  const popupId = `${uid}-popup`

  return (
    <div
      ref={rootRef}
      data-jimble="date-input"
      data-open={open || undefined}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      className={cx(ROOT, className)}
      style={rootStyle}
      onBlur={handleRootBlur}
      {...ime.handlers}
    >
      <div data-part="base" className={textWrapClasses(size, invalid, 'jb:items-center', ANCHOR, classNames?.base)}>
        <input
          {...rest}
          ref={mergedInputRef}
          id={fieldCtl.id}
          type="text"
          autoComplete="off"
          data-part="input"
          className={cx(TEXT_INNER, classNames?.input)}
          value={dv.text}
          placeholder={placeholder ?? placeholderPattern(locale, mode)}
          disabled={disabled}
          readOnly={readOnly || pickerOnly}
          aria-required={isRequired || undefined}
          aria-invalid={fieldCtl.controlProps['aria-invalid']}
          aria-describedby={fieldCtl.controlProps['aria-describedby']}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPointerDown={(event) => {
            onPointerDown?.(event)
            wasOpenOnPointerDown.current = openRef.current
          }}
          onClick={handleInputClick}
          onBlur={(event) => {
            dv.settle()
            onBlur?.(event)
          }}
        />
        <span className={AFFIX}>
          <button
            type="button"
            data-part="calendar-button"
            className={cx(ICON_BUTTON, classNames?.['calendar-button'])}
            aria-label={t('date.openCalendar')}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={popupId}
            disabled={!editable}
            onPointerDown={() => {
              wasOpenOnPointerDown.current = openRef.current
            }}
            onClick={handleButtonClick}
          >
            {renderIcon(calendarDays, 'jb:size-5')}
          </button>
        </span>
      </div>
      <div
        ref={popupRef}
        id={popupId}
        popover="auto"
        role="dialog"
        aria-label={t('date.calendar')}
        data-part="popup"
        className={cx(POPUP, classNames?.popup)}
        onKeyDown={handlePopupKeyDown}
      >
        {open ? (
          <>
            <Calendar
              view={cal.view}
              monthCount={monthCount}
              firstDayOfWeek={firstDayOfWeek}
              focusDay={cal.focusDay}
              today={now}
              bounds={bounds}
              range={range}
              start={draft.start}
              end={range ? draft.end : null}
              pending={cal.pending}
              hoverDay={cal.hoverDay}
              idBase={uid}
              locale={locale}
              t={t}
              classNames={classNames}
              onSelectDay={selectDay}
              onHoverDay={cal.setHoverDay}
              onGridKeyDown={handleGridKeyDown}
              onShiftMonth={cal.shiftMonth}
              onGotoMonth={cal.gotoMonth}
            />
            {time ? (
              <TimeFields
                range={range}
                tStart={draft.tStart}
                tEnd={draft.tEnd}
                hasStart={!!draft.start}
                hasEnd={!!draft.end}
                minuteStep={minuteStep}
                disabled={disabled}
                t={t}
                classNames={classNames}
                onTimeChange={handleTimeChange}
                onCommit={dv.commit}
              />
            ) : null}
            <CalendarFooter
              showToday={!range}
              todayDisabled={isDayDisabled(now, bounds)}
              showDone={time}
              t={t}
              className={classNames?.footer}
              onToday={() => selectDay(now)}
              onClear={clear}
              onDone={() => {
                dv.settle()
                closeToInput()
              }}
            />
          </>
        ) : null}
        <div role="status" className="jb:sr-only">
          {cal.announcement}
        </div>
      </div>
      {name && dv.value ? (
        <input type="hidden" name={name} value={dv.value} form={form} disabled={disabled} />
      ) : null}
      <select
        ref={carrierRef}
        tabIndex={-1}
        aria-hidden="true"
        className="jb:sr-only"
        form={form}
        disabled={disabled}
        defaultValue=""
        onInvalid={handleCarrierInvalid}
        onFocus={() => inputRef.current?.focus()}
      >
        <option value="" />
      </select>
    </div>
  )
}
