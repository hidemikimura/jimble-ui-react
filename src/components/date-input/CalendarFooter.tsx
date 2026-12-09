// DateInput のカレンダーの下の「今日」「クリア」「完了」。公開 API ではない。
import type { MessageKey, MessageParams } from '../../i18n'
import { cx } from '../../internal/cx'
import { TEXT_BTN } from './date-input-classes'

export interface CalendarFooterProps {
  /** 「今日」を出す（期間では出さない） */
  showToday: boolean
  todayDisabled: boolean
  /** 「完了」を出す（時刻を伴うとき） */
  showDone: boolean
  t: (key: MessageKey, params?: MessageParams) => string
  className?: string
  onToday: () => void
  onClear: () => void
  onDone: () => void
}

export function CalendarFooter(props: CalendarFooterProps) {
  const { t } = props
  return (
    <div data-part="footer" className={cx('jb:mt-2 jb:flex jb:items-center jb:justify-between jb:gap-2', props.className)}>
      <span className="jb:flex jb:items-center jb:gap-1">
        {props.showToday ? (
          <button type="button" className={TEXT_BTN} disabled={props.todayDisabled} onClick={props.onToday}>
            {t('date.today')}
          </button>
        ) : null}
        <button type="button" className={TEXT_BTN} onClick={props.onClear}>
          {t('date.clear')}
        </button>
      </span>
      {props.showDone ? (
        <button type="button" className={TEXT_BTN} onClick={props.onDone}>
          {t('date.done')}
        </button>
      ) : null}
    </div>
  )
}
