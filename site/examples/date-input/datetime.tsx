// title: 日付と時刻（time）
import { useState } from 'react'
import { DateInput, Field, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [value, setValue] = useState('2026-09-29T14:30')
  return (
    <Stack gap={2}>
      <Field label="開始日時" hint="日を選んだあとに時・分を入力し、「完了」で閉じます">
        <DateInput name="starts_at" time minuteStep={5} value={value} onValueChange={setValue} />
      </Field>
      <output aria-live="polite">値: {value || '（空）'}</output>
    </Stack>
  )
}
