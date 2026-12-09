import {
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type DragEvent,
  type FocusEvent,
  type FormEvent,
  type Ref,
} from 'react'
import { useTranslate } from '../../i18n'
import { arrowUpTray } from '../../icons/generated'
import { cx } from '../../internal/cx'
import { useFieldControl } from '../../internal/field-context'
import { useFormReset } from '../../internal/form-helpers'
import { renderIcon } from '../../internal/render-icon'
import { withOwnValidity } from '../../internal/own-validity'
import {
  BROWSE,
  BROWSE_ICON,
  HINT,
  LIST,
  ROOT,
  ZONE,
  ZONE_DISABLED,
  ZONE_DRAGGING,
  ZONE_IDLE,
  ZONE_INVALID,
  ZONE_TEXT,
} from './file-input-classes'
import { FileItem, type FileItemPart } from './FileItem'
import { acceptedOf, fileForForm, formatBytes, type FileEntry, type FileRejection, type FileUploader } from './file-utils'
import { dropItems } from './folder'
import { useFileEntries } from './use-file-entries'

export type FileInputPart = 'base' | 'dropzone' | 'browse' | 'hint' | 'list' | FileItemPart

/** `actionsRef` で使える命令的な操作（元のメソッド） */
export interface FileInputActions {
  /** ファイルを追加する（ドロップ・選択と同じ検査をする） */
  addFiles: (files: Iterable<File>) => void
  /** ファイルを 1 つ取り除く（アップロード中なら中止する） */
  removeFile: (file: File) => void
  /** すべて取り除く */
  clear: () => void
  /** 受け付けたファイル（拒否されたものを除く） */
  readonly files: File[]
}

type NativeDivProps = Omit<ComponentPropsWithRef<'div'>, 'children' | 'defaultValue' | 'onChange'>

export interface FileInputProps extends NativeDivProps {
  /** 送信するときの名前。無ければ送信されない */
  name?: string
  /** 属するフォームの id（ネイティブの form 属性） */
  form?: string
  /** 受け付けるファイル。`<input accept>` と同じ書き方（`.pdf,image/*`） */
  accept?: string
  /** 複数のファイルを選べる。付けなければ 1 つだけ（新しく選ぶと置き換わる） */
  multiple?: boolean
  /** 1 ファイルの最大サイズ（バイト） */
  maxSize?: number
  /** ファイルの最大数（`multiple` のとき） */
  maxFiles?: number
  /** 画像のサムネイルを出す（`blob:` の画像を許可する CSP が必要） */
  preview?: boolean
  /** ファイルをサーバーへ送る関数。指定すると、追加されたファイルを自動で送り、フォームにはサーバーが返した値を送る */
  upload?: FileUploader
  /** 追加できない */
  disabled?: boolean
  /** 必須。ファイルが無いと送信できない（Field の中では Field の required も効く） */
  required?: boolean
  /** エラー表示にする（Field の中では自動） */
  invalid?: boolean
  /** 受け付けたファイル（制御）。省略すると非制御 */
  files?: readonly File[]
  /** 受け付けたファイルが変わったとき（追加・削除・reset。元の change イベント） */
  onFilesChange?: (files: File[]) => void
  /** 制限に合わず追加されなかったとき（元の jimble-reject） */
  onReject?: (rejection: FileRejection) => void
  /** アップロードを始めたとき */
  onUploadStart?: (file: File) => void
  /** アップロードが完了したとき（`value` は `upload` が返した値） */
  onUploadComplete?: (file: File, value: string | undefined) => void
  /** アップロードが失敗したとき */
  onUploadError?: (file: File, error: unknown) => void
  /** 命令的な操作（addFiles / removeFile / clear / files） */
  actionsRef?: Ref<FileInputActions>
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<FileInputPart, string>>
}

/** 制限の説明（形式・サイズ・数） */
function useHint(accept: string | undefined, maxSize: number | undefined, maxFiles: number | undefined, multiple: boolean) {
  const t = useTranslate()
  const parts: string[] = []
  if (accept) parts.push(t('file.accept', { types: accept.split(',').map((s) => s.trim()).join('、') }))
  if (maxSize != null) parts.push(t('file.maxSize', { size: formatBytes(maxSize) }))
  if (multiple && maxFiles != null) parts.push(t('file.maxFiles', { count: maxFiles }))
  return parts.join(' / ')
}

const hasFiles = (e: DragEvent) => [...(e.dataTransfer?.types ?? [])].includes('Files')

/** ネイティブの file input の FileList を、受け付けたファイルに合わせる（DataTransfer が無い環境では何もしない） */
function syncNativeFiles(input: HTMLInputElement | null, entries: readonly FileEntry[]) {
  if (!input || typeof DataTransfer === 'undefined') return
  try {
    const transfer = new DataTransfer()
    for (const e of acceptedOf(entries)) transfer.items.add(fileForForm(e))
    input.files = transfer.files
  } catch {
    // 古いブラウザなど、FileList を作れない環境。送信値の同期だけ諦める（一覧と検証は動く）
  }
}

/**
 * ファイルの添付。ドロップエリアにファイルをドラッグ＆ドロップするか、ボタンからファイルを選ぶ。
 * 選んだファイルは一覧に出て、個別に削除できる。
 *
 * - フォームには、`name` を付けた本物の `<input type="file">` で参加する（FileList を DataTransfer で一覧と同期）。
 * - `accept`・`maxSize`・`maxFiles` に合わないファイルは追加されず、理由つきで一覧に出る（`onReject`）。
 * - `upload` に関数を渡すと、追加されたファイルを自動でサーバーへ送る（進捗表示・中止・再試行つき）。
 *   その場合、フォームには**サーバーが返した値**（ID など）が hidden input で送られ、ファイルそのものは送られない。
 *   アップロード中・失敗のファイルがあるとフォームの検証が通らない（「アップロードが完了していません」）。
 * - キーボードの操作先は「ファイルを選択」ボタン。ドロップは追加の手段。
 * - `multiple` なら、フォルダーをドロップすると、中のファイル（サブフォルダーも）を `docs/a.pdf` のような
 *   相対パスで追加する（隠しファイルは除く）。`multiple` でなければ、フォルダーは追加しない（`folder` で拒否）。
 * - 追加・削除・拒否・完了は `role="status"` で読み上げる。
 * - `className`・`style`・ほかの props（`ref` を含む）は root に渡る。命令的な操作は `actionsRef`。
 *
 * 状態は root の data 属性で CSS から選べる: `data-has-files` / `data-dragging` / `data-invalid` / `data-disabled`。
 *
 * @cssprop [--jimble-icon-button-hover-bg] / [--jimble-icon-button-hover-fg] - 削除などの小さなボタンの hover の色
 * @cssprop [--jimble-file-input-button-hover-bg] / [--jimble-file-input-button-hover-fg] - 「ファイルを選択」の hover の色
 * @cssprop [--jimble-file-input-radius] - ドロップエリアの角丸
 * @cssprop [--jimble-input-width] - 幅（既定 auto）
 */
export function FileInput(props: FileInputProps) {
  const {
    name,
    form,
    accept,
    multiple = false,
    maxSize,
    maxFiles,
    preview = false,
    upload,
    disabled = false,
    required,
    invalid: invalidProp,
    files,
    onFilesChange,
    onReject,
    onUploadStart,
    onUploadComplete,
    onUploadError,
    actionsRef,
    classNames,
    className,
    id,
    onBlur,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    ...rest
  } = props
  const t = useTranslate()
  const uid = useId()
  const hintId = `${uid}-hint`
  const browseTextId = `${uid}-browse`
  const ctl = useFieldControl({ id, required, describedBy: ariaDescribedBy, invalid: invalidProp })
  const { field } = ctl
  const rootRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const browseRef = useRef<HTMLButtonElement | null>(null)
  const dragDepth = useRef(0)
  const [dragging, setDragging] = useState(false)

  const list = useFileEntries({
    multiple,
    accept,
    maxSize,
    maxFiles,
    preview,
    disabled,
    upload,
    files,
    onFilesChange,
    onReject,
    onUploadStart,
    onUploadComplete,
    onUploadError,
  })
  const { entries, entriesRef, add, addDropped, removeFile, clear } = list
  const accepted = acceptedOf(entries)

  useImperativeHandle(
    actionsRef,
    () => ({
      addFiles: (incoming) => add([...incoming].map((file) => ({ file }))),
      removeFile,
      clear,
      get files() {
        return acceptedOf(entriesRef.current).map((e) => e.file)
      },
    }),
    [add, removeFile, clear, entriesRef],
  )

  // ---- フォーム（ネイティブの FileList の同期・reset）と検証 ----------------------------------------
  useLayoutEffect(() => syncNativeFiles(inputRef.current, entries), [entries])
  useFormReset(inputRef, (el) => el.form, clear)

  const isRequired = ctl.controlProps.required ?? false
  const pending = accepted.some((e) => e.status === 'uploading' || e.status === 'error')
  const ownMessage = pending
    ? t('file.uploadPending')
    : isRequired && accepted.length === 0
      ? t('validation.valueMissing')
      : ''
  const fieldValue = accepted.map((e) => e.path ?? e.file.name)
  const fieldValueKey = fieldValue.join('\n')
  const { onValueChange: evaluate, touch } = ctl
  useEffect(() => {
    const el = inputRef.current
    if (el) evaluate(withOwnValidity(el, ownMessage), fieldValueKey ? fieldValueKey.split('\n') : [])
  }, [evaluate, ownMessage, fieldValueKey])
  const touchNow = useCallback(() => {
    const el = inputRef.current
    if (el) touch(withOwnValidity(el, ownMessage), fieldValue)
  }, [touch, ownMessage, fieldValue])

  const handleInvalid = (event: FormEvent<HTMLInputElement>) => {
    if (field) event.preventDefault()
    touchNow()
  }
  const handleRootBlur = (event: FocusEvent<HTMLDivElement>) => {
    onBlur?.(event)
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    touchNow()
  }

  // ---- 選択・ドロップ ---------------------------------------------------------------------------
  const handlePick = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = [...(event.currentTarget.files ?? [])]
    add(picked.map((file) => ({ file })))
    // 追加しなかった（disabled など）ときも、FileList を一覧に戻す
    syncNativeFiles(event.currentTarget, entriesRef.current)
  }
  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    if (!hasFiles(e) || disabled) return
    e.preventDefault()
    dragDepth.current++
    setDragging(true)
  }
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (!hasFiles(e) || disabled) return
    e.preventDefault() // これが無いと drop が起きない
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'
  }
  const handleDragLeave = () => {
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setDragging(false)
  }
  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    if (!hasFiles(e)) return
    e.preventDefault()
    dragDepth.current = 0
    setDragging(false)
    if (disabled || !e.dataTransfer) return
    // フォルダーの項目は、drop の中で取り出す（イベントのあとでは読めない）
    const items = dropItems(e.dataTransfer)
    if (items.some((i) => i.kind === 'folder')) void addDropped(items)
    else add(items.flatMap((i) => (i.kind === 'file' ? [{ file: i.file }] : [])))
  }
  const handleRemove = (entry: FileEntry) => {
    removeFile(entry.id)
    browseRef.current?.focus()
  }

  // ---- 描画 -----------------------------------------------------------------------------------
  const invalid = ctl.invalid
  const hint = useHint(accept, maxSize, maxFiles, multiple)
  const describedBy = [hint ? hintId : '', ctl.controlProps['aria-describedby'] ?? ''].filter(Boolean).join(' ') || undefined
  const groupLabelledBy = ariaLabelledBy ?? (ariaLabel ? undefined : field?.labelId)
  const zoneState = dragging ? ZONE_DRAGGING : invalid ? ZONE_INVALID : ZONE_IDLE

  return (
    <div
      {...rest}
      ref={(el) => {
        rootRef.current = el
        const { ref } = props
        if (typeof ref === 'function') return ref(el)
        if (ref) ref.current = el
      }}
      data-jimble="file-input"
      data-has-files={accepted.length > 0 || undefined}
      data-dragging={dragging || undefined}
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      className={cx(ROOT, classNames?.base, className)}
      onBlur={handleRootBlur}
    >
      <div
        role="group"
        data-part="dropzone"
        aria-label={ariaLabel}
        aria-labelledby={groupLabelledBy}
        className={cx(ZONE, zoneState, disabled && ZONE_DISABLED, classNames?.dropzone)}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <span className={ZONE_TEXT}>{dragging ? t('file.dropActive') : t('file.drop')}</span>
        <button
          ref={browseRef}
          id={ctl.id}
          type="button"
          data-part="browse"
          className={cx(BROWSE, classNames?.browse)}
          disabled={disabled}
          aria-labelledby={field?.labelId ? `${field.labelId} ${browseTextId}` : undefined}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          onClick={() => inputRef.current?.click()}
        >
          {renderIcon(arrowUpTray, BROWSE_ICON)}
          <span id={browseTextId}>{t('file.browse')}</span>
        </button>
        {hint ? (
          <span id={hintId} data-part="hint" className={cx(HINT, classNames?.hint)}>
            {hint}
          </span>
        ) : null}
        <input
          ref={inputRef}
          type="file"
          className="jb:sr-only"
          tabIndex={-1}
          aria-hidden="true"
          // ファイルが無いときは名前を外す（空のファイルを送らない。元と同じく何も送信しない）
          name={upload || accepted.length === 0 ? undefined : name}
          form={form}
          multiple={multiple}
          accept={accept}
          disabled={disabled}
          onChange={handlePick}
          onInvalid={handleInvalid}
        />
      </div>
      {entries.length ? (
        <ul data-part="list" className={cx(LIST, classNames?.list)} aria-label={t('file.list')}>
          {entries.map((e) => (
            <FileItem
              key={e.id}
              entry={e}
              previewUrl={list.previews.get(e.id)}
              uploads={upload !== undefined}
              disabled={disabled}
              classNames={classNames}
              onRemove={handleRemove}
              onRetry={(entry) => void list.retry(entry)}
            />
          ))}
        </ul>
      ) : null}
      <div role="status" className="jb:sr-only">
        {list.announcement}
      </div>
      {upload && name
        ? accepted
            .filter((e) => e.status === 'done')
            .map((e) => (
              <input key={e.id} type="hidden" name={name} value={e.result ?? e.file.name} form={form} disabled={disabled} />
            ))
        : null}
    </div>
  )
}
