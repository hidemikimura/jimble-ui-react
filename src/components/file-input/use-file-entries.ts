// ファイルの一覧（追加・拒否・削除・アップロード・読み上げ・制御モードの同期）をまとめたフック。公開 API ではない。
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useTranslate } from '../../i18n'
import {
  acceptedOf,
  createEntry,
  entryName,
  formatBytes,
  matchesAccept,
  sameFiles,
  type FileEntry,
  type FileRejection,
  type FileUploader,
} from './file-utils'
import { readFolder, type DropItem, type DroppedFile } from './folder'

/** 読み上げを消すまでの時間 */
const ANNOUNCE_MS = 3000

export interface UseFileEntriesOptions {
  multiple: boolean
  accept?: string
  maxSize?: number
  maxFiles?: number
  preview: boolean
  disabled: boolean
  upload?: FileUploader
  /** 制御モードのファイル（undefined なら非制御） */
  files?: readonly File[]
  onFilesChange?: (files: File[]) => void
  onReject?: (rejection: FileRejection) => void
  onUploadStart?: (file: File) => void
  onUploadComplete?: (file: File, value: string | undefined) => void
  onUploadError?: (file: File, error: unknown) => void
}

interface FolderReject {
  name: string
  message: string
}

type SizedReason = 'type' | 'size' | 'count'

export function useFileEntries(options: UseFileEntriesOptions) {
  const t = useTranslate()
  const [entries, setEntriesState] = useState<FileEntry[]>([])
  const entriesRef = useRef(entries)
  const [announcement, setAnnouncement] = useState('')
  const announceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const aborts = useRef(new Map<string, AbortController>())
  const previews = useRef(new Map<string, string>())
  const opts = useRef(options)
  opts.current = options

  const setEntries = useCallback((next: FileEntry[]) => {
    entriesRef.current = next
    setEntriesState(next)
  }, [])
  const patch = useCallback(
    (id: string, change: Partial<FileEntry>) => {
      setEntries(entriesRef.current.map((e) => (e.id === id ? { ...e, ...change } : e)))
    },
    [setEntries],
  )

  const announce = useCallback((text: string) => {
    setAnnouncement(text)
    clearTimeout(announceTimer.current)
    announceTimer.current = setTimeout(() => setAnnouncement(''), ANNOUNCE_MS)
  }, [])

  /** 受け付けたファイルの並びが変わっていれば onFilesChange を呼ぶ */
  const notify = useCallback((prev: readonly FileEntry[], next: readonly FileEntry[]) => {
    const before = acceptedOf(prev).map((e) => e.file)
    const after = acceptedOf(next).map((e) => e.file)
    if (!sameFiles(before, after)) opts.current.onFilesChange?.(after)
  }, [])

  const dispose = useCallback((e: FileEntry) => {
    aborts.current.get(e.id)?.abort()
    aborts.current.delete(e.id)
    const url = previews.current.get(e.id)
    if (url) URL.revokeObjectURL(url)
    previews.current.delete(e.id)
  }, [])

  const addPreview = useCallback((e: FileEntry) => {
    if (opts.current.preview && e.file.type.startsWith('image/') && typeof URL.createObjectURL === 'function') {
      previews.current.set(e.id, URL.createObjectURL(e.file))
    }
  }, [])

  const startUpload = useCallback(
    async (entry: FileEntry) => {
      const { upload } = opts.current
      if (!upload) return
      const abort = new AbortController()
      aborts.current.set(entry.id, abort)
      patch(entry.id, { status: 'uploading', progress: 0, message: undefined })
      opts.current.onUploadStart?.(entry.file)
      try {
        const result = await upload(entry.file, {
          onProgress: (n) => {
            if (!abort.signal.aborted) patch(entry.id, { progress: Math.min(Math.max(n, 0), 1) })
          },
          signal: abort.signal,
          path: entry.path,
        })
        if (abort.signal.aborted) return
        const value = typeof result === 'string' ? result : result?.value
        patch(entry.id, { status: 'done', progress: 1, result: value })
        announce(t('file.uploaded', { name: entryName(entry) }))
        opts.current.onUploadComplete?.(entry.file, value)
      } catch (error) {
        if (abort.signal.aborted) return
        patch(entry.id, { status: 'error', message: t('file.error') })
        announce(t('file.uploadFailed', { name: entryName(entry) }))
        opts.current.onUploadError?.(entry.file, error)
      } finally {
        aborts.current.delete(entry.id)
      }
    },
    [announce, patch, t],
  )

  const reasonText = useCallback(
    (reason: SizedReason): string => {
      const { maxSize, maxFiles } = opts.current
      if (reason === 'type') return t('file.rejectType')
      if (reason === 'size') return t('file.rejectSize', { size: formatBytes(maxSize ?? 0) })
      return t('file.rejectCount', { count: maxFiles ?? 0 })
    },
    [t],
  )

  /**
   * ファイルを追加する。合わないファイルは、理由つきで一覧に出て、追加されない。
   * 1 つだけ選べるときは、新しいファイルで置き換える（フォルダーだけなら、選んであるファイルは残す）
   */
  const add = useCallback(
    (incoming: readonly DroppedFile[], folderRejects: readonly FolderReject[] = []) => {
      const { disabled, multiple, accept, maxSize, maxFiles } = opts.current
      if (disabled || (!incoming.length && !folderRejects.length)) return
      const prev = entriesRef.current
      const targets = multiple ? incoming : incoming.slice(-1)
      let kept = acceptedOf(prev) // 前回の拒否表示は、新しい操作で消す
      if (!multiple && targets.length) {
        kept.forEach(dispose)
        kept = []
      }
      const added: FileEntry[] = []
      const rejects: FileEntry[] = []
      for (const { file, path } of targets) {
        const reason: SizedReason | undefined = !matchesAccept(file, accept)
          ? 'type'
          : maxSize != null && file.size > maxSize
            ? 'size'
            : multiple && maxFiles != null && kept.length + added.length >= maxFiles
              ? 'count'
              : undefined
        if (reason) {
          rejects.push(createEntry(file, { path, status: 'rejected', message: reasonText(reason) }))
          opts.current.onReject?.({ file, reason })
        } else {
          const entry = createEntry(file, { path })
          addPreview(entry)
          added.push(entry)
        }
      }
      for (const { name, message } of folderRejects) {
        const file = new File([], name)
        rejects.push(createEntry(file, { status: 'rejected', message }))
        opts.current.onReject?.({ file, reason: 'folder' })
      }
      const next = [...kept, ...added, ...rejects]
      setEntries(next)
      notify(prev, next)
      const messages: string[] = []
      if (added.length) messages.push(t('file.added', { name: added.map(entryName).join('、') }))
      if (rejects.length) {
        messages.push(rejects.map((e) => t('file.rejected', { name: entryName(e), reason: e.message ?? '' })).join('。'))
      }
      if (messages.length) announce(messages.join('。'))
      if (opts.current.upload) added.forEach((e) => void startUpload(e))
    },
    [addPreview, announce, dispose, notify, reasonText, setEntries, startUpload, t],
  )

  /** ドロップされたフォルダーを読んでから追加する（multiple でなければ、フォルダーは追加しない） */
  const addDropped = useCallback(
    async (items: readonly DropItem[]) => {
      const files: DroppedFile[] = []
      const folderRejects: FolderReject[] = []
      for (const item of items) {
        if (item.kind === 'file') files.push({ file: item.file })
        else if (!opts.current.multiple) folderRejects.push({ name: item.entry.name, message: t('file.rejectFolder') })
        else {
          try {
            files.push(...(await readFolder(item.entry)))
          } catch {
            folderRejects.push({ name: item.entry.name, message: t('file.folderError') })
          }
        }
      }
      add(files, folderRejects)
    },
    [add, t],
  )

  /** ファイルを 1 つ取り除く（アップロード中なら中止する）。File か一覧の id で指定する */
  const removeFile = useCallback(
    (target: File | string) => {
      const prev = entriesRef.current
      const e = prev.find((x) => x.id === target || x.file === target)
      if (!e) return
      dispose(e)
      const next = prev.filter((x) => x !== e)
      setEntries(next)
      notify(prev, next)
      announce(t('file.removed', { name: entryName(e) }))
    },
    [announce, dispose, notify, setEntries, t],
  )

  /** すべて取り除く */
  const clear = useCallback(() => {
    const prev = entriesRef.current
    prev.forEach(dispose)
    setEntries([])
    notify(prev, [])
  }, [dispose, notify, setEntries])

  // 制御モード: files と一覧の受け付け済みのファイルがずれたら、files に合わせる
  // （既存の行は状態を保ち、新しいファイルは検査せずに追加する。upload があれば送る）
  const filesProp = options.files
  useLayoutEffect(() => {
    if (filesProp === undefined) return
    const current = entriesRef.current
    const accepted = acceptedOf(current)
    if (sameFiles(accepted.map((e) => e.file), filesProp)) return
    const byFile = new Map(accepted.map((e) => [e.file, e]))
    const fresh: FileEntry[] = []
    const kept = filesProp.map((file) => {
      const found = byFile.get(file)
      if (found) return found
      const entry = createEntry(file)
      addPreview(entry)
      fresh.push(entry)
      return entry
    })
    const keptSet = new Set(kept)
    accepted.filter((e) => !keptSet.has(e)).forEach(dispose)
    setEntries([...kept, ...current.filter((e) => e.status === 'rejected')])
    if (opts.current.upload) fresh.forEach((e) => void startUpload(e))
  }, [filesProp, entries, addPreview, dispose, setEntries, startUpload])

  // 外したときは、アップロードを中止し、サムネイルを解放する
  useEffect(
    () => () => {
      entriesRef.current.forEach(dispose)
      clearTimeout(announceTimer.current)
    },
    [dispose],
  )

  return {
    entries,
    entriesRef,
    previews: previews.current,
    announcement,
    add,
    addDropped,
    removeFile,
    clear,
    retry: startUpload,
  }
}
