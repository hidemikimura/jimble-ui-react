// title: 期間と時刻（range と time・フォーム）
import { useState } from 'react'
import { Button, DateInput, Field, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [result, setResult] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setResult(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
      }}
      onReset={() => setResult('')}
    >
      <Stack gap={4}>
        <Field label="開催期間" required>
          <DateInput name="event" range time defaultValue="2026-09-29T09:00/2026-09-30T18:30" />
        </Field>
        <Stack direction="horizontal" gap={2}>
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </Stack>
        <output aria-live="polite">{result}</output>
      </Stack>
    </form>
  )
}
