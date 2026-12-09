// DateInput のカレンダー（月の見出しと日付のグリッド）。WAI-ARIA の date picker dialog のグリッド部分。公開 API ではない。
import { useState, type KeyboardEvent } from 'react'
import type { MessageKey, MessageParams } from '../../i18n'
import { chevronDown, chevronLeft, chevronRight } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { addMonths, compare, isSame, monthMatrix, toISO, type YMD } from '../../internal/date'
import { renderIcon } from '../../internal/render-icon'
import { DAY, ICON_BUTTON, TITLE_CONTROL } from './date-input-classes'
import { formatDayFull, isDayDisabled, monthIndex, type Bounds } from './date-input-model'

export type CalendarPart = 'months' | 'header' | 'title' | 'grid' | 'day' | 'month-select' | 'year-input'

/** 年として受け付ける範囲（internal/date の isValid と同じ） */
const MIN_YEAR = 1000
const MAX_YEAR = 9999

export interface CalendarProps {
  /** 表示する最初の月（d は 1） */
  view: YMD
  monthCount: number
  firstDayOfWeek: number
  /** ロービング tabindex の対象の日 */
  focusDay: YMD
  today: YMD
  bounds: Bounds
  range: boolean
  start: YMD | null
  end: YMD | null
  /** 期間の 1 回目のクリックで選んだ日 */
  pending: YMD | null
  hoverDay: YMD | null
  /** 見出しの id の接頭辞 */
  idBase: string
  locale: string
  t: (key: MessageKey, params?: MessageParams) => string
  classNames?: Partial<Record<CalendarPart, string>>
  onSelectDay: (day: YMD) => void
  onHoverDay: (day: YMD) => void
  onGridKeyDown: (event: KeyboardEvent<HTMLTableElement>) => void
  onShiftMonth: (n: number) => void
  onGotoMonth: (y: number, m: number) => void
}

/** 期間の強調に使う範囲（確定済み、または選びかけの開始とホバー） */
function rangeBounds(p: CalendarProps): { from: YMD; to: YMD } | null {
  if (!p.range) return null
  if (p.pending && p.hoverDay) {
    return compare(p.hoverDay, p.pending) < 0
      ? { from: p.hoverDay, to: p.pending }
      : { from: p.pending, to: p.hoverDay }
  }
  return p.start && p.end ? { from: p.start, to: p.end } : null
}

const utcDate = (y: number, m: number, d = 1) => new Date(Date.UTC(y, m - 1, d))

function Day(props: { p: CalendarProps; day: YMD; bounds: { from: YMD; to: YMD } | null }) {
  const { p, day, bounds } = props
  const pendingStart = p.pending
  const isStart = pendingStart
    ? isSame(day, bounds?.from) && isSame(day, pendingStart)
    : isSame(day, p.start)
  const isEnd = p.range && !pendingStart && isSame(day, p.end)
  const previewEdge = !!pendingStart && !!bounds && (isSame(day, bounds.from) || isSame(day, bounds.to))
  const inRange = !!bounds && compare(day, bounds.from) >= 0 && compare(day, bounds.to) <= 0
  const edge = isStart || isEnd || previewEdge
  const isToday = isSame(day, p.today)
  let label = formatDayFull(day, p.locale)
  if (p.range && isStart) label += ` (${p.t('date.rangeStartDay')})`
  else if (isEnd) label += ` (${p.t('date.rangeEndDay')})`
  const tone = edge ? DAY.edge : inRange ? DAY.inRange : isToday ? DAY.today : DAY.normal
  const hover = () => {
    if (pendingStart && !isSame(p.hoverDay, day)) p.onHoverDay(day)
  }
  return (
    <td role="gridcell" aria-selected={edge || inRange} className="jb:group jb:p-0">
      <button
        type="button"
        data-part="day"
        data-date={toISO(day)}
        className={cx(tone, p.classNames?.day)}
        tabIndex={isSame(day, p.focusDay) ? 0 : -1}
        aria-label={label}
        aria-current={isToday ? 'date' : undefined}
        disabled={isDayDisabled(day, p.bounds)}
        onClick={() => p.onSelectDay(day)}
        onPointerEnter={hover}
        onFocus={hover}
      >
        {day.d}
      </button>
    </td>
  )
}

/** 最初の月の見出し: 月の選択と年の入力（言語の並び・単位で並べる） */
function TitleControls(props: { p: CalendarProps; first: YMD }) {
  const { p, first } = props
  const [yearDraft, setYearDraft] = useState<string | null>(null)
  const min = p.bounds.min?.date ?? null
  const max = p.bounds.max?.date ?? null
  const monthName = (m: number) =>
    new Intl.DateTimeFormat(p.locale, { month: 'long', timeZone: 'UTC' }).format(utcDate(2024, m))
  const monthOutOfRange = (m: number) =>
    (min !== null && monthIndex({ y: first.y, m }) < monthIndex(min)) ||
    (max !== null && monthIndex({ y: first.y, m }) > monthIndex(max))
  const parts = new Intl.DateTimeFormat(p.locale, { year: 'numeric', month: 'long', timeZone: 'UTC' }).formatToParts(
    utcDate(2024, 1),
  )
  const yearIdx = parts.findIndex((x) => x.type === 'year')
  const yearFirst = yearIdx < parts.findIndex((x) => x.type === 'month')
  // 年の直後の文字（日本語の「年」）
  const next = parts[yearIdx + 1]
  const yearSuffix = next?.type === 'literal' ? next.value.trim() : ''

  // 4 桁の年がそろった時点で移る（スピンボタンの上下も同じ）。途中の入力は、離れたら表示中の年に戻す
  const handleYearChange = (raw: string) => {
    const y = Number.parseInt(raw, 10)
    if (Number.isInteger(y) && y >= MIN_YEAR && y <= MAX_YEAR) {
      p.onGotoMonth(y, first.m)
      setYearDraft(null)
    } else setYearDraft(raw)
  }

  const month = (
    <span className="jb:relative jb:inline-flex jb:items-center">
      <select
        data-part="month-select"
        className={cx(TITLE_CONTROL, 'jb:appearance-none jb:pr-6', p.classNames?.['month-select'])}
        aria-label={p.t('date.month')}
        value={first.m}
        onChange={(e) => p.onGotoMonth(first.y, Number(e.currentTarget.value))}
      >
        {Array.from({ length: 12 }, (_, n) => (
          <option key={n} value={n + 1} disabled={monthOutOfRange(n + 1)}>
            {monthName(n + 1)}
          </option>
        ))}
      </select>
      <span className="jb:pointer-events-none jb:absolute jb:end-1.5 jb:text-fg-muted" aria-hidden="true">
        {renderIcon(chevronDown, 'jb:size-4')}
      </span>
    </span>
  )
  const year = (
    <>
      <input
        data-part="year-input"
        type="number"
        className={cx(TITLE_CONTROL, 'jb:w-20 jb:text-center', p.classNames?.['year-input'])}
        min={min?.y}
        max={max?.y}
        step={1}
        inputMode="numeric"
        aria-label={p.t('date.year')}
        value={yearDraft ?? String(first.y)}
        onChange={(e) => handleYearChange(e.currentTarget.value)}
        onBlur={() => setYearDraft(null)}
      />
      {yearSuffix ? <span aria-hidden="true">{yearSuffix}</span> : null}
    </>
  )
  return yearFirst ? (
    <>
      {year}
      {month}
    </>
  ) : (
    <>
      {month}
      {year}
    </>
  )
}

function Month(props: { p: CalendarProps; index: number }) {
  const { p, index } = props
  const first = addMonths({ y: p.view.y, m: p.view.m, d: 1 }, index)
  const weeks = monthMatrix(first.y, first.m, p.firstDayOfWeek)
  const weekdayName = (style: 'short' | 'long', n: number) =>
    new Intl.DateTimeFormat(p.locale, { weekday: style, timeZone: 'UTC' }).format(
      // 2024-01-07 は日曜日
      utcDate(2024, 1, 7 + ((p.firstDayOfWeek + n) % 7)),
    )
  const title = new Intl.DateTimeFormat(p.locale, { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    utcDate(first.y, first.m),
  )
  const titleId = `${p.idBase}-title-${index}`
  const bounds = rangeBounds(p)
  const spacer = <span className="jb:size-7 jb:shrink-0" />
  return (
    <div>
      <div data-part="header" className={cx('jb:mb-2 jb:flex jb:items-center jb:justify-between jb:gap-2', p.classNames?.header)}>
        {index === 0 ? (
          <button
            type="button"
            className={ICON_BUTTON}
            aria-label={p.t('date.previousMonth')}
            onClick={() => p.onShiftMonth(-1)}
          >
            {renderIcon(chevronLeft, 'jb:size-5')}
          </button>
        ) : (
          spacer
        )}
        {index === 0 ? (
          <div className="jb:flex jb:items-center jb:gap-1 jb:text-sm jb:font-semibold">
            <span data-part="title" id={titleId} aria-live="polite" className={cx('jb:sr-only', p.classNames?.title)}>
              {title}
            </span>
            <TitleControls p={p} first={first} />
          </div>
        ) : (
          <div data-part="title" id={titleId} aria-live="off" className={cx('jb:text-sm jb:font-semibold', p.classNames?.title)}>
            {title}
          </div>
        )}
        {index === p.monthCount - 1 ? (
          <button type="button" className={ICON_BUTTON} aria-label={p.t('date.nextMonth')} onClick={() => p.onShiftMonth(1)}>
            {renderIcon(chevronRight, 'jb:size-5')}
          </button>
        ) : (
          spacer
        )}
      </div>
      <table
        data-part="grid"
        role="grid"
        aria-labelledby={titleId}
        aria-multiselectable={p.range || undefined}
        className={cx('jb:border-separate jb:border-spacing-0', p.classNames?.grid)}
        onKeyDown={p.onGridKeyDown}
      >
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, n) => (
              <th
                key={n}
                scope="col"
                className="jb:size-9 jb:text-center jb:text-xs jb:font-medium jb:text-fg-muted"
                aria-label={weekdayName('long', n)}
              >
                {weekdayName('short', n)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, w) => (
            <tr key={w}>
              {week.map((day, i) =>
                day ? <Day key={i} p={p} day={day} bounds={bounds} /> : <td key={i} role="presentation" className="jb:p-0" />,
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** 月のグリッドを monthCount 個並べる */
export function Calendar(props: CalendarProps) {
  return (
    <div data-part="months" className={cx('jb:flex jb:flex-wrap jb:gap-x-6 jb:gap-y-3', props.classNames?.months)}>
      {Array.from({ length: props.monthCount }, (_, i) => (
        <Month key={i} p={props} index={i} />
      ))}
    </div>
  )
}
