// title: 期間（range・2 か月表示）
import { useState } from 'react'
import { DateInput, Field, Stack, splitDateRange } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [value, setValue] = useState('')
  // 値は「開始/終了」の 1 つの文字列。splitDateRange で開始と終了に分けられる
  const { start, end } = splitDateRange(value)
  return (
    <Stack gap={2}>
      <Field label="期間" hint="1 回目のクリックで開始日、2 回目で終了日を選びます">
        <DateInput name="period" range months={2} firstDayOfWeek={1} value={value} onValueChange={setValue} />
      </Field>
      <output aria-live="polite">{value ? `開始: ${start} / 終了: ${end}` : '未選択'}</output>
    </Stack>
  )
}
