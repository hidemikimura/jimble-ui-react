// デュアルリストボックスの中央のボタン（追加・削除・すべて・上へ・下へ）。描画だけを受け持つ。公開 API ではない。
import { useTranslate } from '../../i18n'
import { arrowDown, arrowLeft, arrowRight, arrowUp } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import { ARROW_ICON, BTN_ICON, CONTROLS, MOVE_BTN, PRIMARY_BTN } from './dual-listbox-classes'
import type { DualListboxPart } from './DualListboxPanel'

export interface ControlsProps {
  /** 右の見出し（ボタンの読み上げの名前に入る） */
  target: string
  moveAll: boolean
  reorderable: boolean
  classNames: Partial<Record<DualListboxPart, string>> | undefined
  canAddAll: boolean
  canAdd: boolean
  canRemove: boolean
  canRemoveAll: boolean
  canMoveUp: boolean
  canMoveDown: boolean
  onAddAll(): void
  onAdd(): void
  onRemove(): void
  onRemoveAll(): void
  onMoveUp(): void
  onMoveDown(): void
}

export function DualListboxControls(props: ControlsProps) {
  const { target, classNames: cn } = props
  const t = useTranslate()
  return (
    <div data-part="controls" className={cx(CONTROLS, cn?.controls)}>
      {props.moveAll ? (
        <button
          data-part="add-all"
          type="button"
          className={cx(MOVE_BTN, cn?.['add-all'])}
          disabled={!props.canAddAll}
          aria-label={t('transfer.addAllLabel', { target })}
          onClick={props.onAddAll}
        >
          {t('transfer.addAll')}
        </button>
      ) : null}
      <button
        data-part="add"
        type="button"
        className={cx(PRIMARY_BTN, cn?.add)}
        disabled={!props.canAdd}
        aria-label={t('transfer.addLabel', { target })}
        onClick={props.onAdd}
      >
        {t('transfer.add')}
        {renderIcon(arrowRight, ARROW_ICON)}
      </button>
      <button
        data-part="remove"
        type="button"
        className={cx(MOVE_BTN, cn?.remove)}
        disabled={!props.canRemove}
        aria-label={t('transfer.removeLabel', { target })}
        onClick={props.onRemove}
      >
        {renderIcon(arrowLeft, ARROW_ICON)}
        {t('transfer.remove')}
      </button>
      {props.moveAll ? (
        <button
          data-part="remove-all"
          type="button"
          className={cx(MOVE_BTN, cn?.['remove-all'])}
          disabled={!props.canRemoveAll}
          aria-label={t('transfer.removeAllLabel', { target })}
          onClick={props.onRemoveAll}
        >
          {t('transfer.removeAll')}
        </button>
      ) : null}
      {props.reorderable ? (
        <>
          <button
            data-part="move-up"
            type="button"
            className={cx(MOVE_BTN, cn?.['move-up'])}
            disabled={!props.canMoveUp}
            aria-label={t('transfer.moveUpLabel')}
            onClick={props.onMoveUp}
          >
            {renderIcon(arrowUp, BTN_ICON)}
            {t('transfer.moveUp')}
          </button>
          <button
            data-part="move-down"
            type="button"
            className={cx(MOVE_BTN, cn?.['move-down'])}
            disabled={!props.canMoveDown}
            aria-label={t('transfer.moveDownLabel')}
            onClick={props.onMoveDown}
          >
            {renderIcon(arrowDown, BTN_ICON)}
            {t('transfer.moveDown')}
          </button>
        </>
      ) : null}
    </div>
  )
}
