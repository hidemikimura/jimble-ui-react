// DateInput の値・表示・検証の純粋な計算（公開 API ではない）。日付の計算そのものは src/internal/date.ts を使う。
import type { MessageKey, MessageParams } from '../../i18n'
import {
  compare,
  compareDateTime,
  formatDateTime,
  formatDateTimePattern,
  parseDateTimeInput,
  parseISODateTime,
  parseRangeInput,
  toISODateTime,
  type DateTime,
  type YMD,
} from '../../internal/date'

/** 時・分 */
export interface Time {
  h: number
  m: number
}

/** 使い方（単一 / 期間、時刻の有無） */
export interface DateMode {
  range: boolean
  time: boolean
}

/**
 * 入力中の状態。単一のときは start だけ。期間の途中（終了が未入力）は end が null。
 * 時刻は日付が無くても保持する（元の #tStart / #tEnd と同じ）
 */
export interface Draft {
  start: YMD | null
  end: YMD | null
  tStart: Time
  tEnd: Time
}

/** 既定の時刻: 開始は 00:00、終了は 23:59（その日全体） */
export const DEFAULT_START_TIME: Time = { h: 0, m: 0 }
export const DEFAULT_END_TIME: Time = { h: 23, m: 59 }
/** 並べられる月の数の上限 */
export const MAX_MONTHS = 3
/** 入力例に使う日時（書式の例のメッセージ用） */
const EXAMPLE_DATE: YMD = { y: 2026, m: 9, d: 29 }

export const emptyDraft = (): Draft => ({
  start: null,
  end: null,
  tStart: DEFAULT_START_TIME,
  tEnd: DEFAULT_END_TIME,
})

const toDateTime = (date: YMD | null, t: Time, withTime: boolean): DateTime | null =>
  date ? { date, h: withTime ? t.h : 0, m: withTime ? t.m : 0 } : null

export const startDateTime = (d: Draft, mode: DateMode) => toDateTime(d.start, d.tStart, mode.time)
export const endDateTime = (d: Draft, mode: DateMode) => toDateTime(d.end, d.tEnd, mode.time)

/** 値の文字列。期間は開始と終了がそろっているときだけ `開始/終了`、それ以外は空 */
export function draftToValue(d: Draft, mode: DateMode): string {
  const s = startDateTime(d, mode)
  if (!s) return ''
  if (!mode.range) return toISODateTime(s, mode.time)
  const e = endDateTime(d, mode)
  return e ? `${toISODateTime(s, mode.time)}/${toISODateTime(e, mode.time)}` : ''
}

/** 値の文字列を状態にする（元の value の setter）。不正なら日付は空にし、時刻は前のまま */
export function parseValue(raw: string, mode: DateMode, prev: Draft): Draft {
  const parts = raw.split('/')
  const a = parseISODateTime(parts[0])
  const b = mode.range ? parseISODateTime(parts[1]) : null
  const ok = a && (!mode.range || (parts.length === 2 && b))
  if (!ok) return { ...prev, start: null, end: null }
  return {
    start: a.date,
    end: mode.range && b ? b.date : null,
    tStart: { h: a.h, m: a.m },
    tEnd: b ? { h: b.h, m: b.m } : prev.tEnd,
  }
}

/** 入力された文字を状態にする（元の #onInput）。解釈できなければ日付は空、時刻は前のまま */
export function parseText(text: string, locale: string, mode: DateMode, prev: Draft): Draft {
  if (mode.range) {
    const r = parseRangeInput(text, locale, mode.time)
    if (!r || r === 'invalid') return { ...prev, start: null, end: null }
    return {
      start: r.start.date,
      end: r.end?.date ?? null,
      tStart: { h: r.start.h, m: r.start.m },
      tEnd: r.end ? { h: r.end.h, m: r.end.m } : prev.tEnd,
    }
  }
  const p = parseDateTimeInput(text, locale, mode.time)
  if (!p || p === 'invalid') return { ...prev, start: null, end: null }
  return { ...prev, start: p.date, end: null, tStart: { h: p.h, m: p.m } }
}

/** 期間の表示の区切り（日本語は「 〜 」、ほかは「 – 」） */
export const rangeSeparator = (locale: string): string => (locale.startsWith('ja') ? ' 〜 ' : ' – ')

/** 表示の文字（日本語なら `2026/09/29 14:30`、期間は `開始 〜 終了`） */
export function formatDraft(d: Draft, locale: string, mode: DateMode): string {
  const s = startDateTime(d, mode)
  if (!s) return ''
  const e = endDateTime(d, mode)
  const fmt = (dt: DateTime) => formatDateTime(dt, locale, mode.time)
  return mode.range && e ? `${fmt(s)}${rangeSeparator(locale)}${fmt(e)}` : fmt(s)
}

/** 書式の例（検証メッセージ用。例: `2026/09/29`） */
export function formatExample(locale: string, mode: DateMode): string {
  const at = (h: number): DateTime => ({ date: EXAMPLE_DATE, h, m: 0 })
  const one = formatDateTime(at(14), locale, mode.time)
  return mode.range ? `${formatDateTime(at(9), locale, mode.time)}${rangeSeparator(locale)}${one}` : one
}

/** プレースホルダー（例: `yyyy/mm/dd`、期間は `yyyy/mm/dd 〜 yyyy/mm/dd`） */
export function placeholderPattern(locale: string, mode: DateMode): string {
  const p = formatDateTimePattern(locale, mode.time)
  return mode.range ? `${p}${rangeSeparator(locale)}${p}` : p
}

/** 日付の min / max（`YYYY-MM-DD` または日時）。不正なら null */
export interface Bounds {
  min: DateTime | null
  max: DateTime | null
}
export const parseBounds = (min: string | undefined, max: string | undefined): Bounds => ({
  min: parseISODateTime(min),
  max: parseISODateTime(max),
})

/** min / max の外の日か（日付だけで比べる） */
export function isDayDisabled(day: YMD, bounds: Bounds): boolean {
  const min = bounds.min?.date
  const max = bounds.max?.date
  return !!((min && compare(day, min) < 0) || (max && compare(day, max) > 0))
}

type Translate = (key: MessageKey, params?: MessageParams) => string

export interface ValidateInput {
  /** 入力欄に表示している文字 */
  text: string
  draft: Draft
  mode: DateMode
  required: boolean
  bounds: Bounds
  locale: string
}

/** 部品自身の検証（元の computeValidity）。問題なければ空文字、あればメッセージ */
export function validateDraft(input: ValidateInput, t: Translate): string {
  const { draft, mode, bounds, locale } = input
  if (!input.text.trim()) return input.required ? t('validation.valueMissing') : ''
  const s = startDateTime(draft, mode)
  const e = endDateTime(draft, mode)
  if (!s) return t('validation.dateFormat', { example: formatExample(locale, mode) })
  if (mode.range && !e) return t('validation.rangeIncomplete')
  if (mode.range && e && compareDateTime(e, s) < 0) return t('validation.rangeOrder')
  const cmp = (a: DateTime, b: DateTime) => (mode.time ? compareDateTime(a, b) : compare(a.date, b.date))
  const fmt = (dt: DateTime) => formatDateTime(dt, locale, mode.time)
  const { min, max } = bounds
  const edges = [s, e].filter((x): x is DateTime => x !== null)
  if (min && edges.some((x) => cmp(x, min) < 0)) return t('validation.rangeUnderflow', { min: fmt(min) })
  if (max && edges.some((x) => cmp(x, max) > 0)) return t('validation.rangeOverflow', { max: fmt(max) })
  return ''
}

/** 読み上げ用の日付（`2026年9月29日火曜日` など） */
export function formatDayFull(day: YMD, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' }).format(
    new Date(Date.UTC(day.y, day.m - 1, day.d)),
  )
}

/** months の値を 1〜3 に収める */
export const clampMonthCount = (n: number | undefined): number =>
  Math.min(Math.max(Math.trunc(n ?? 1) || 1, 1), MAX_MONTHS)

/** 月の通し番号（年をまたぐ比較用） */
export const monthIndex = (v: { y: number; m: number }): number => v.y * 12 + v.m

/** 期間の開始・終了を値から取り出す（元の start / end プロパティの代わり）。範囲でなければ end は空 */
export function splitDateRange(value: string): { start: string; end: string } {
  const [start = '', end = ''] = value.split('/')
  return { start, end }
}
