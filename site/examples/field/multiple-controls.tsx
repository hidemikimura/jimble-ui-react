// title: 1 つの field に複数の部品（姓と名・ほかの部品の値を使う検証）
import { useState } from 'react'
import { Button, Field, Input, Stack, type FieldValue } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [result, setResult] = useState('')
  // ほかの部品の値は、state に持って validate から読む（元の context.get(name) の代わり）
  const [lastName, setLastName] = useState('')
  const [firstName, setFirstName] = useState('')

  // 部品ごとに、その部品の値で呼ばれる。state が変わると、すべての部品が検証し直される
  const validate = (value: FieldValue) => {
    if (!value) return '姓と名を入力してください。'
    return lastName.length + firstName.length > 10 ? '氏名は合わせて 10 文字以内で入力してください。' : null
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setResult('送信しました: ' + JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
      }}
    >
      <Stack gap={4}>
        <Field label="氏名" hint="姓と名を合わせて 10 文字以内で入力してください" validate={validate}>
          <Stack direction="horizontal" gap={2}>
            {/* 読み上げの名前は「氏名 姓」「氏名 名」になる */}
            <Input
              name="last_name"
              aria-label="姓"
              placeholder="山田"
              autoComplete="family-name"
              value={lastName}
              onValueChange={setLastName}
            />
            <Input
              name="first_name"
              aria-label="名"
              placeholder="太郎"
              autoComplete="given-name"
              value={firstName}
              onValueChange={setFirstName}
            />
          </Stack>
        </Field>
        <div>
          <Button type="submit" variant="primary">
            登録
          </Button>
        </div>
        <output aria-live="polite">{result}</output>
      </Stack>
    </form>
  )
}
