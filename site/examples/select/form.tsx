// title: フォームの送信とリセット
import { useState } from 'react'
import { Button, Field, Option, Select, Stack } from '@hidemikimura/jimble-ui-react'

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
        <Field label="役割" required>
          <Select name="role" placeholder="選択してください">
            <Option value="admin">管理者</Option>
            <Option value="editor">編集者</Option>
            <Option value="viewer">閲覧者</Option>
          </Select>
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
