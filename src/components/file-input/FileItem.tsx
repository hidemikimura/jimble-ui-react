import { useTranslate } from '../../i18n'
import { arrowPath, check, document as documentIcon, xMark } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { renderIcon } from '../../internal/render-icon'
import {
  BODY,
  DONE_ICON,
  ICON,
  ICON_BOX,
  ICON_BUTTON,
  ICON_BUTTON_ICON,
  ITEM,
  ITEM_BAD,
  ITEM_OK,
  NAME,
  PREVIEW,
  PROGRESS,
  STATUS_BAD,
  STATUS_OK,
} from './file-input-classes'
import { entryName, formatBytes, type FileEntry } from './file-utils'

export type FileItemPart = 'item' | 'preview' | 'name' | 'status' | 'progress' | 'remove' | 'retry'

interface FileItemProps {
  entry: FileEntry
  /** サムネイルの URL（`preview` で画像のとき） */
  previewUrl?: string
  /** アップロードする部品か（待機中の表示に使う） */
  uploads: boolean
  disabled: boolean
  classNames?: Partial<Record<FileItemPart, string>>
  onRemove: (entry: FileEntry) => void
  onRetry: (entry: FileEntry) => void
}

const PERCENT = 100

/** ファイルの一覧の 1 行（内部の部品。公開しない） */
export function FileItem(props: FileItemProps) {
  const { entry: e, previewUrl, uploads, disabled, classNames, onRemove, onRetry } = props
  const t = useTranslate()
  const name = entryName(e)
  const percent = Math.round(e.progress * PERCENT)
  const bad = e.status === 'error' || e.status === 'rejected'
  const status =
    e.status === 'uploading'
      ? t('file.uploading', { percent })
      : e.status === 'done'
        ? t('file.done')
        : bad
          ? (e.message ?? '')
          : uploads
            ? t('file.waiting')
            : ''

  return (
    <li data-part="item" data-status={e.status} className={cx(ITEM, bad ? ITEM_BAD : ITEM_OK, classNames?.item)}>
      {previewUrl ? (
        <img data-part="preview" className={cx(PREVIEW, classNames?.preview)} alt="" src={previewUrl} />
      ) : (
        <span className={ICON_BOX}>{renderIcon(documentIcon, ICON)}</span>
      )}
      <span className={BODY}>
        <span data-part="name" className={cx(NAME, classNames?.name)}>
          {name}
        </span>
        <span data-part="status" className={cx(bad ? STATUS_BAD : STATUS_OK, classNames?.status)}>
          {formatBytes(e.file.size)}
          {status ? ` · ${status}` : null}
          {e.status === 'done' ? renderIcon(check, DONE_ICON) : null}
        </span>
        {e.status === 'uploading' ? (
          <progress
            data-part="progress"
            className={cx(PROGRESS, classNames?.progress)}
            max={PERCENT}
            value={percent}
            aria-label={name}
          />
        ) : null}
      </span>
      {e.status === 'error' && !disabled ? (
        <button
          type="button"
          data-part="retry"
          className={cx(ICON_BUTTON, classNames?.retry)}
          aria-label={t('file.retry', { name })}
          onClick={() => onRetry(e)}
        >
          {renderIcon(arrowPath, ICON_BUTTON_ICON)}
        </button>
      ) : null}
      {disabled ? null : (
        <button
          type="button"
          data-part="remove"
          className={cx(ICON_BUTTON, classNames?.remove)}
          aria-label={e.status === 'uploading' ? t('file.cancel', { name }) : t('file.remove', { name })}
          onClick={() => onRemove(e)}
        >
          {renderIcon(xMark, ICON_BUTTON_ICON)}
        </button>
      )}
    </li>
  )
}
