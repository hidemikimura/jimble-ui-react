import { useLayoutEffect, useRef, type ChangeEvent, type MouseEvent } from 'react'
import { check, minus } from '../../icons/generated'
import { renderIcon } from '../../internal/render-icon'
import { CHECKBOX, CHECKBOX_WRAP, CHECK_ICON, MINUS_ICON } from './classes'

interface TableCheckboxProps {
  label: string
  checked: boolean
  indeterminate?: boolean
  /** checked は操作後の状態。range は Shift を押していたか */
  onToggle: (checked: boolean, range: boolean) => void
}

/** 表の選択の列のチェックボックス（ネイティブの input。見た目は元の jimble-checkbox の sm） */
export function TableCheckbox({ label, checked, indeterminate = false, onToggle }: TableCheckboxProps) {
  const ref = useRef<HTMLInputElement>(null)
  // change には修飾キーが無いので、直前の click で Shift を覚える
  const shift = useRef(false)
  useLayoutEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate
  }, [indeterminate])
  return (
    <span className={CHECKBOX_WRAP}>
      <input
        ref={ref}
        type="checkbox"
        aria-label={label}
        className={CHECKBOX}
        checked={checked}
        onClick={(e: MouseEvent<HTMLInputElement>) => {
          shift.current = e.shiftKey
        }}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          onToggle(e.currentTarget.checked, shift.current)
          shift.current = false
        }}
      />
      {renderIcon(check, CHECK_ICON)}
      {renderIcon(minus, MINUS_ICON)}
    </span>
  )
}
