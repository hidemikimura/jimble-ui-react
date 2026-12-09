// コマンドパレットの `load`（サーバーで探す）。入力が止まってから呼び、古い検索は中止する（コンボボックスと同じ）。
import { useCallback, useEffect, useRef, useState } from 'react'
import type { CommandItem } from './Command'

/** 検索語からコマンドを返す関数（サーバーへの問い合わせなど）。`signal` は古い検索で中止される */
export type CommandLoader = (query: string, signal: AbortSignal) => CommandItem[] | Promise<CommandItem[]>

interface LoadOptions {
  load: CommandLoader | undefined
  delay: number
  minLength: number
  onError?: (error: unknown) => void
  /** 結果が出た（成功・失敗とも） */
  onSettled?: () => void
}

export interface CommandLoadState {
  items: CommandItem[]
  loading: boolean
  error: boolean
  /** query で探す。immediate なら待たずに呼ぶ */
  schedule(query: string, immediate?: boolean): void
  /** 進行中の検索をやめる */
  cancel(): void
}

export function useCommandLoad(options: LoadOptions): CommandLoadState {
  const opts = useRef(options)
  opts.current = options
  const [items, setItems] = useState<CommandItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const abort = useRef<AbortController | undefined>(undefined)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const requestId = useRef(0)

  const cancel = useCallback(() => {
    clearTimeout(timer.current)
    abort.current?.abort()
    requestId.current++
    setLoading(false)
  }, [])

  const schedule = useCallback(
    (query: string, immediate = false) => {
      const { load, delay, minLength } = opts.current
      if (!load) return
      cancel()
      setError(false)
      if (query.trim().length < minLength) {
        setItems([])
        opts.current.onSettled?.()
        return
      }
      const id = requestId.current
      const controller = new AbortController()
      abort.current = controller
      setLoading(true)
      const run = async () => {
        try {
          const result = await load(query, controller.signal)
          if (id !== requestId.current) return
          setItems(Array.isArray(result) ? result : [])
        } catch (err) {
          if (id !== requestId.current || controller.signal.aborted) return
          setItems([])
          setError(true)
          opts.current.onError?.(err)
        }
        setLoading(false)
        opts.current.onSettled?.()
      }
      if (immediate) void run()
      else timer.current = setTimeout(() => void run(), delay)
    },
    [cancel],
  )

  useEffect(() => cancel, [cancel])

  return { items, loading, error, schedule, cancel }
}
