// title: 範囲（min / max）と月曜始まり
import { DateInput, Field } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Field label="予約日" hint="2026年9月10日から20日の間で選べます">
      <DateInput name="reserve" defaultValue="2026-09-15" min="2026-09-10" max="2026-09-20" firstDayOfWeek={1} />
    </Field>
  )
}
