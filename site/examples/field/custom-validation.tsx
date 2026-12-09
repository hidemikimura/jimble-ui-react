// title: 独自の検証（validate・同期と非同期）
import { useRef, useState } from 'react'
import { Button, Field, Input, Stack, type FieldValue } from '@hidemikimura/jimble-ui-react'

// 同期の検証: 値を受け取り、エラーメッセージ（文字列）を返す。問題なければ null
function validateEmail(value: FieldValue) {
  if (!value) return '必須です。'
  if (!String(value).endsWith('@example.com')) return '社用アドレス（@example.com）を入力してください。'
  return null
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function Example() {
  const [result, setResult] = useState('')
  // 非同期の確認（サーバーへの問い合わせなど）は validate の外で行い、結果を state に入れる
  const [checked, setChecked] = useState<{ value: string; taken: boolean } | null>(null)
  const latest = useRef('')

  const checkUser = async (value: string) => {
    latest.current = value
    await sleep(400) // 通信の代わり
    if (latest.current !== value) return // 古い結果は捨てる
    setChecked({ value, taken: value === 'admin' })
  }

  // validate は state を読むだけ（同期）。state が変わると、validate が作り直されて検証し直される
  const validateUser = (value: FieldValue) => {
    if (!value) return '必須です。'
    if (checked?.value !== value) return '確認中です。' // 結果が出るまでは送信されない
    return checked.taken ? 'このユーザー名は使われています。' : null
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setResult('送信しました: ' + JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
      }}
    >
      <Stack gap={4}>
        <Field label="メールアドレス" hint="社用アドレス（@example.com）を入力してください" validate={validateEmail}>
          <Input type="email" name="email" autoComplete="email" />
        </Field>
        <Field
          label="アカウント名"
          hint="名前が使われていないか、入力後にサーバーで確認します（「admin」は使用済みの例）"
          validate={validateUser}
        >
          <Input name="user" autoComplete="off" onValueChange={(value) => void checkUser(value)} />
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
