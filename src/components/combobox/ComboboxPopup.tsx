// 候補の面（popover）と一覧（listbox）の描画。状態は持たない。公開 API ではない。
import { Fragment, type MouseEvent, type Ref } from 'react'
import { useTranslate } from '../../i18n'
import { check } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import {
  EMPTY,
  GROUP_LABEL,
  OPTION,
  OPTION_ACTIVE,
  OPTION_CHECK,
  OPTION_DISABLED,
  OPTION_LABEL,
  POPUP,
} from './combobox-classes'
import { toBlocks, type Row } from './combobox-types'

export interface ComboboxPopupProps {
  popupRef: Ref<HTMLDivElement>
  listId: string
  rows: readonly Row[]
  values: readonly string[]
  activeKey: string | undefined
  multiple: boolean
  loading: boolean
  /** 一覧の名前 */
  label: string | undefined
  /** 候補が無いときの文言 */
  emptyText: string
  optionId: (key: string) => string
  groupId: (group: string) => string
  isDisabled: (row: Row) => boolean
  onPick: (row: Row) => void
  onHover: (row: Row) => void
  classNames?: { popup?: string; listbox?: string; group?: string; groupLabel?: string; option?: string; empty?: string }
}

/** 押してもフォーカスを入力欄から動かさない */
const keepFocus = (event: MouseEvent) => event.preventDefault()

export function ComboboxPopup(props: ComboboxPopupProps) {
  const { rows, values, activeKey, classNames, optionId, groupId, isDisabled, onPick, onHover } = props
  const t = useTranslate()
  const empty = rows.length === 0

  const renderRow = (r: Row) => {
    const selected = !r.create && values.includes(r.key)
    const disabled = isDisabled(r)
    const active = r.key === activeKey
    return (
      <div
        key={r.key}
        id={optionId(r.key)}
        role="option"
        data-part="option"
        data-value={r.create ? undefined : r.key}
        data-active={active || undefined}
        data-create={r.create || undefined}
        data-selected={selected || undefined}
        aria-selected={selected}
        aria-disabled={disabled || undefined}
        className={cx(OPTION, active && OPTION_ACTIVE, disabled && OPTION_DISABLED, classNames?.option)}
        onClick={() => onPick(r)}
        onPointerMove={() => {
          if (!disabled && !active) onHover(r)
        }}
      >
        <span className={OPTION_LABEL}>{r.create ? t('combobox.create', { text: r.item.label }) : r.item.label}</span>
        {selected ? renderIcon(check, OPTION_CHECK) : null}
      </div>
    )
  }

  return (
    <div ref={props.popupRef} popover="manual" data-part="popup" className={cx(POPUP, classNames?.popup)}>
      <div
        id={props.listId}
        role="listbox"
        data-part="listbox"
        aria-label={props.label}
        aria-multiselectable={props.multiple || undefined}
        aria-busy={props.loading || undefined}
        hidden={empty}
        className={classNames?.listbox}
        onMouseDown={keepFocus}
      >
        {toBlocks(rows).map((b, i) =>
          b.group ? (
            <div key={`g:${b.group}`} role="group" data-part="group" aria-labelledby={groupId(b.group)} className={classNames?.group}>
              <div id={groupId(b.group)} role="presentation" data-part="group-label" className={cx(GROUP_LABEL, classNames?.groupLabel)}>
                {b.group}
              </div>
              {b.rows.map(renderRow)}
            </div>
          ) : (
            <Fragment key={`u:${i}`}>{b.rows.map(renderRow)}</Fragment>
          ),
        )}
      </div>
      {empty ? (
        <div data-part="empty" className={cx(EMPTY, classNames?.empty)} onMouseDown={keepFocus}>
          {props.emptyText}
        </div>
      ) : null}
    </div>
  )
}
