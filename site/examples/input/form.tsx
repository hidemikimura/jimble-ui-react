// title: フォームの送信とリセット（Enter でも送信できる）
import { useState } from 'react'
import { Button, Field, Input, Stack } from '@hidemikimura/jimble-ui-react'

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
        <Field label="お名前">
          {/* 非制御（defaultValue）なら、フォームのリセットでこの値に戻る */}
          <Input name="name" defaultValue="山田" />
        </Field>
        <Field label="メモ">
          <Input name="memo" />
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
