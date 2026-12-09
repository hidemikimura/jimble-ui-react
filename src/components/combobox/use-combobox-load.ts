// `load` で候補を取得する（元の #scheduleLoad / #cancelLoad）。公開 API ではない。
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ComboboxItem, ComboboxLoader } from './combobox-types'

export interface UseComboboxLoadOptions {
  load: ComboboxLoader | undefined
  /** 呼ぶまでの待ち時間（ミリ秒） */
  delay: number
  /** 呼ぶ最小の文字数 */
  minLength: number
  onError: ((error: unknown) => void) | undefined
  /** 取得が終わったとき（成功・失敗とも）。先頭の候補を active にするため */
  onSettled: () => void
}

export interface ComboboxLoadState {
  loaded: ComboboxItem[]
  /** 最後に取得できた検索語（無ければ undefined） */
  loadedQuery: string | undefined
  loading: boolean
  loadError: boolean
  /** 取得を予約する。入力ごとの呼び出しは待ってからまとめ、古い検索は中止する */
  schedule: (query: string, immediate?: boolean) => void
  /** 予約・取得中の検索を止める */
  cancel: () => void
}

/** `load` の取得状態。要求 ID と AbortController で、古い検索の結果を捨てる */
export function useComboboxLoad(options: UseComboboxLoadOptions): ComboboxLoadState {
  const [loaded, setLoaded] = useState<ComboboxItem[]>([])
  const [loadedQuery, setLoadedQuery] = useState<string | undefined>(undefined)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const optionsRef = useRef(options)
  optionsRef.current = options
  const reqId = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const abort = useRef<AbortController | undefined>(undefined)

  const stop = useCallback(() => {
    clearTimeout(timer.current)
    abort.current?.abort()
    reqId.current++
  }, [])

  const cancel = useCallback(() => {
    stop()
    setLoading(false)
  }, [stop])

  const schedule = useCallback(
    (query: string, immediate = false) => {
      const { load, delay, minLength } = optionsRef.current
      if (!load) return
      stop()
      setLoadError(false)
      if (query.trim().length < minLength) {
        setLoaded([])
        setLoadedQuery(undefined)
        setLoading(false)
        return
      }
      const id = reqId.current
      const controller = new AbortController()
      abort.current = controller
      setLoading(true)
      const run = async () => {
        try {
          const result = await load(query, controller.signal)
          if (id !== reqId.current) return
          setLoaded(Array.isArray(result) ? result : [])
          setLoadedQuery(query)
        } catch (error: unknown) {
          if (id !== reqId.current || controller.signal.aborted) return
          setLoaded([])
          setLoadedQuery(undefined)
          setLoadError(true)
          optionsRef.current.onError?.(error)
        }
        setLoading(false)
        optionsRef.current.onSettled()
      }
      if (immediate) void run()
      else timer.current = setTimeout(() => void run(), delay)
    },
    [stop],
  )

  useEffect(() => stop, [stop])

  return { loaded, loadedQuery, loading, loadError, schedule, cancel }
}
