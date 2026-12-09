// ファイル添付の型と小さな関数（元の jimble-file-input.ts から移植）。

export type FileStatus = 'ready' | 'uploading' | 'done' | 'error' | 'rejected'
export type FileRejectReason = 'type' | 'size' | 'count' | 'folder'

/** `upload` に渡す補助 */
export interface FileUploadContext {
  /** 進捗を 0〜1 で伝える */
  onProgress: (fraction: number) => void
  /** 中止されたときに abort される（fetch に渡す） */
  signal: AbortSignal
  /** フォルダーのドロップで追加したときの、フォルダー名から始まる相対パス（`docs/a.pdf`） */
  path?: string
}

/**
 * ファイルをサーバーへ送る関数。成功したら、フォームに送る値（サーバーが返した ID など）を返す。
 * 返さなければ（`undefined`）、フォームにはファイル名が送られる。失敗するときは例外を投げる。
 */
export type FileUploader = (
  file: File,
  context: FileUploadContext,
) => Promise<string | { value: string } | void>

/** 追加されたファイル（一覧の 1 行） */
export interface FileEntry {
  id: string
  file: File
  /** フォルダーのドロップで追加したときの、フォルダー名から始まる相対パス（`docs/a.pdf`） */
  path?: string
  status: FileStatus
  /** 進捗 0〜1（アップロード中） */
  progress: number
  /** エラー・拒否の理由 */
  message?: string
  /** `upload` が返した値 */
  result?: string
}

/** 制限に合わず追加されなかったファイル（`folder` の `file` はフォルダー名の空のファイル） */
export interface FileRejection {
  file: File
  reason: FileRejectReason
}

const UNITS = ['KB', 'MB', 'GB', 'TB'] as const
const KIB = 1024
const ROUND_ABOVE = 10

/** バイト数を読みやすく（1.5 MB など） */
export function formatBytes(bytes: number): string {
  if (bytes < KIB) return `${bytes} B`
  let n = bytes / KIB
  let i = 0
  while (n >= KIB && i < UNITS.length - 1) {
    n /= KIB
    i++
  }
  return `${n >= ROUND_ABOVE || Number.isInteger(n) ? Math.round(n) : n.toFixed(1)} ${UNITS[i]}`
}

/** `accept`（`.pdf,image/*` など）にファイルが合うか。`accept` が空なら常に合う */
export function matchesAccept(file: File, accept: string | undefined): boolean {
  const tokens = (accept ?? '')
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
  if (!tokens.length) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return tokens.some((t) =>
    t.startsWith('.') ? name.endsWith(t) : t.endsWith('/*') ? type.startsWith(t.slice(0, -1)) : type === t,
  )
}

/** 一覧・読み上げに出す名前（フォルダーから追加したものは相対パス） */
export const entryName = (e: FileEntry): string => e.path ?? e.file.name

/** 拒否されたものを除いた一覧 */
export const acceptedOf = (entries: readonly FileEntry[]): FileEntry[] =>
  entries.filter((e) => e.status !== 'rejected')

/** 2 つのファイルの並びが同じ（同じ File オブジェクトが同じ順）か */
export function sameFiles(a: readonly File[], b: readonly File[]): boolean {
  return a.length === b.length && a.every((f, i) => f === b[i])
}

let entryCounter = 0
/** 一覧の 1 行を作る */
export function createEntry(file: File, init: Partial<Omit<FileEntry, 'id' | 'file'>> = {}): FileEntry {
  return { id: `f${++entryCounter}`, file, status: 'ready', progress: 0, ...init }
}

/** フォームに送るファイル。フォルダーから追加したものは、相対パスをファイル名にした複製（ネイティブのフォルダー送信と同じ） */
export function fileForForm(entry: FileEntry): File {
  if (!entry.path) return entry.file
  return new File([entry.file], entry.path, { type: entry.file.type, lastModified: entry.file.lastModified })
}
