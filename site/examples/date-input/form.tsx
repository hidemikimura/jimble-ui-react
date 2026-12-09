// title: フォームの送信とリセット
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
        <Field label="生年月日" required>
          {/* 非制御（defaultValue）なら、フォームのリセットでこの値に戻る */}
          <DateInput name="birthday" defaultValue="1990-04-01" />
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
