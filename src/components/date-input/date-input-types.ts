import type { ComponentPropsWithRef } from 'react'
import type { TextControlSize } from '../input/text-control'
import type { CalendarPart } from './Calendar'
import type { TimePart } from './TimeFields'

export type DateInputSize = TextControlSize
export type DateInputPart = 'base' | 'input' | 'calendar-button' | 'popup' | 'footer' | CalendarPart | TimePart

type NativeInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'size' | 'min' | 'max' | 'children' | 'prefix' | 'name' | 'form' | 'step'
>

/** DateInput の props */
export interface DateInputProps extends NativeInputProps {
  /**
   * 値（制御）。日付は `YYYY-MM-DD`、`time` なら `YYYY-MM-DDTHH:mm`、`range` なら `開始/終了`
   * （例: `2026-09-01/2026-09-10`）。未入力・不正・期間の途中は空文字
   */
  value?: string
  /** 最初の値（非制御）。フォームの reset でもこの値に戻る */
  defaultValue?: string
  /** 値が変わるたび（元の input イベント）。値そのものを受け取る */
  onValueChange?: (value: string) => void
  /** 入力が確定したとき（元の change イベント。blur・Enter・カレンダーで選択・時刻の欄から離れた・クリア）。期間は終了まで選んだとき */
  onValueCommit?: (value: string) => void
  /** 送信するときの名前。値は ISO の文字列 1 つ（期間も `開始/終了` の 1 つ）。空なら送信されない */
  name?: string
  /** 属するフォームの id（ネイティブの form 属性） */
  form?: string
  /** 選べる最小（`YYYY-MM-DD` または `YYYY-MM-DDTHH:mm`） */
  min?: string
  /** 選べる最大（`YYYY-MM-DD` または `YYYY-MM-DDTHH:mm`） */
  max?: string
  /** 期間（開始と終了）を選ぶ */
  range?: boolean
  /** 時刻（時・分）も選ぶ */
  time?: boolean
  /** 手入力を不可にし、カレンダーからだけ選ばせる。入力欄のクリック・Space・↓ で開き、Backspace / Delete で消せる */
  pickerOnly?: boolean
  /** 並べて表示する月の数（1〜3）。既定 1 */
  months?: number
  /** 分の刻み。既定 1 */
  minuteStep?: number
  /** 週の最初の曜日（0=日曜、1=月曜 …）。既定 0 */
  firstDayOfWeek?: number
  /** カレンダーを開いているか（制御） */
  open?: boolean
  /** 最初に開いているか（非制御） */
  defaultOpen?: boolean
  /** カレンダーの開閉が変わったとき */
  onOpenChange?: (open: boolean) => void
  /** 高さ 32 / 36 / 40px。既定は md */
  size?: DateInputSize
  /** エラー表示にする（Field の中では、触れた後の検証結果から自動で決まる） */
  invalid?: boolean
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<DateInputPart, string>>
}

