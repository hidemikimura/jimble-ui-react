// DateInput の時刻の欄（24 時間表記の「時」「分」）。公開 API ではない。
import { useState } from 'react'
import type { MessageKey, MessageParams } from '../../i18n'
import { cx } from '../../internal/cx'
import { TIME_INPUT } from './date-input-classes'
import type { Time } from './date-input-model'

export type TimePart = 'time' | 'time-hour' | 'time-minute'
export type TimeWhich = 'start' | 'end'
type Unit = 'h' | 'm'

const MAX: Record<Unit, number> = { h: 23, m: 59 }
const pad2 = (n: number) => String(n).padStart(2, '0')

/** 入力された文字を時・分の値にする（範囲外は丸める）。数でなければ null */
export function clampTimeUnit(raw: string, unit: Unit): number | null {
  const n = Number.parseInt(raw, 10)
  if (!Number.isFinite(n)) return null
  return Math.min(Math.max(n, 0), MAX[unit])
}

interface TimeInputProps {
  part: 'time-hour' | 'time-minute'
  unit: Unit
  value: number
  step: number
  disabled: boolean
  label: string
  className?: string
  onTimeChange: (unit: Unit, value: number) => void
  onCommit: () => void
}

/** 時か分の 1 つの欄。入力中は打った文字を表示し、離れたら 2 桁に整える */
function TimeInput(props: TimeInputProps) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <input
      data-part={props.part}
      type="number"
      className={cx(TIME_INPUT, props.className)}
      min={0}
      max={MAX[props.unit]}
      step={props.step}
      inputMode="numeric"
      aria-label={props.label}
      disabled={props.disabled}
      value={draft ?? pad2(props.value)}
      onChange={(e) => {
        const raw = e.currentTarget.value
        setDraft(raw)
        const n = clampTimeUnit(raw, props.unit)
        if (n !== null) props.onTimeChange(props.unit, n)
      }}
      onBlur={() => {
        setDraft(null)
        props.onCommit()
      }}
    />
  )
}

export interface TimeFieldsProps {
  range: boolean
  tStart: Time
  tEnd: Time
  hasStart: boolean
  hasEnd: boolean
  minuteStep: number
  disabled: boolean
  t: (key: MessageKey, params?: MessageParams) => string
  classNames?: Partial<Record<TimePart, string>>
  onTimeChange: (which: TimeWhich, time: Time) => void
  onCommit: () => void
}

/** 時刻の領域。期間なら開始・終了の 2 行 */
export function TimeFields(props: TimeFieldsProps) {
  const { t } = props
  const step = Math.max(Math.trunc(props.minuteStep) || 1, 1)
  const row = (which: TimeWhich, label: string) => {
    const time = which === 'start' ? props.tStart : props.tEnd
    const has = which === 'start' ? props.hasStart : props.hasEnd
    const change = (unit: Unit, n: number) => props.onTimeChange(which, { ...time, [unit]: n })
    return (
      <div role="group" aria-label={label} className="jb:flex jb:items-center jb:gap-2">
        {props.range ? (
          <span className="jb:w-10 jb:text-sm jb:text-fg-muted">
            {which === 'start' ? t('date.timeStart') : t('date.timeEnd')}
          </span>
        ) : null}
        <TimeInput
          part="time-hour"
          unit="h"
          value={time.h}
          step={1}
          disabled={!has || props.disabled}
          label={t('date.hour')}
          className={props.classNames?.['time-hour']}
          onTimeChange={change}
          onCommit={props.onCommit}
        />
        <span aria-hidden="true">:</span>
        <TimeInput
          part="time-minute"
          unit="m"
          value={time.m}
          step={step}
          disabled={!has || props.disabled}
          label={t('date.minute')}
          className={props.classNames?.['time-minute']}
          onTimeChange={change}
          onCommit={props.onCommit}
        />
      </div>
    )
  }
  return (
    <div
      data-part="time"
      className={cx('jb:mt-3 jb:flex jb:flex-col jb:gap-2 jb:border-t jb:border-line-divider jb:pt-3', props.classNames?.time)}
    >
      {props.range ? (
        <>
          {row('start', t('date.startTime'))}
          {row('end', t('date.endTime'))}
        </>
      ) : (
        row('start', t('date.time'))
      )}
    </div>
  )
}
