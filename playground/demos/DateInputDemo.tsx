import { useState, type FormEvent } from 'react'
import { Button, Field } from '../../src'
import { DateInput } from '../../src'

export const title = 'DateInput'

/** フォームの送信内容を表示する小さな補助 */
function useSubmitted() {
  const [submitted, setSubmitted] = useState('')
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))))
  }
  return { submitted, onSubmit, onReset: () => setSubmitted('') }
}

export default function DateInputDemo() {
  const single = useSubmitted()
  const rangeTime = useSubmitted()
  const [controlled, setControlled] = useState('2026-09-29')
  return (
    <>
      <h3>基本（Field と組み合わせる）</h3>
      <div className="pg-stack">
        <Field label="開始日" hint="例: 2026/09/29（カレンダーからも選べます）">
          <DateInput name="start" />
        </Field>
        <Field label="締切日" required>
          <DateInput name="due" defaultValue="2026-09-29" />
        </Field>
      </div>

      <h3>日付と時刻（time）</h3>
      <Field label="開始日時" hint="日を選んだあとに時・分を入力し、「完了」で閉じます">
        <DateInput name="starts_at" time defaultValue="2026-09-29T14:30" minuteStep={5} />
      </Field>

      <h3>フォームの送信とリセット</h3>
      <form className="pg-stack" onSubmit={single.onSubmit} onReset={single.onReset}>
        <Field label="生年月日" required>
          <DateInput name="birthday" defaultValue="1990-04-01" />
        </Field>
        <div className="pg-row">
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </div>
        <output aria-live="polite">{single.submitted}</output>
      </form>

      <h3>範囲（min / max）と月曜始まり</h3>
      <Field label="予約日" hint="2026年9月10日から20日の間で選べます">
        <DateInput name="reserve" defaultValue="2026-09-15" min="2026-09-10" max="2026-09-20" firstDayOfWeek={1} />
      </Field>

      <h3>期間と時刻（range と time・フォーム）</h3>
      <form className="pg-stack" onSubmit={rangeTime.onSubmit} onReset={rangeTime.onReset}>
        <Field label="開催期間" required>
          <DateInput name="event" range time defaultValue="2026-09-29T09:00/2026-09-30T18:30" />
        </Field>
        <div className="pg-row">
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </div>
        <output aria-live="polite">{rangeTime.submitted}</output>
      </form>

      <h3>期間（range・2 か月表示）</h3>
      <Field label="期間" hint="1 回目のクリックで開始日、2 回目で終了日を選びます">
        <DateInput name="period" range months={2} firstDayOfWeek={1} />
      </Field>

      <h3>手入力不可（pickerOnly）と制御</h3>
      <div className="pg-stack">
        <Field label="配達希望日" hint="入力欄をクリックするとカレンダーが開きます">
          <DateInput pickerOnly value={controlled} onValueChange={setControlled} />
        </Field>
        <output>value: {controlled || '（空）'}</output>
      </div>
    </>
  )
}
