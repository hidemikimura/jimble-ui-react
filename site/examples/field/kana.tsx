// title: 外から検証する（氏名からフリガナを自動入力）
import { useState } from 'react'
import { Button, Field, Input, Stack, type FieldValue } from '@hidemikimura/jimble-ui-react'

// 実際は Autokana.js などで、氏名の入力からフリガナを作る。ここでは、それを真似た小さな変換表で代わりにする
const KANA: Record<string, string> = { 山: 'ヤマ', 田: 'ダ', 太: 'タ', 郎: 'ロウ', ' ': ' ' }
const toKana = (text: string) => [...text].map((c) => KANA[c] ?? '').join('')
const KANA_MISSING = 'フリガナを入力してください。'
const validateKana = (value: FieldValue) => (value ? null : KANA_MISSING)

export default function Example() {
  const [result, setResult] = useState('')
  const [name, setName] = useState('')
  const [kana, setKana] = useState('')
  // 触れていなくてもエラーを見せたいときは、Field の error で表示する（フリガナが入れば消える）
  const [forceError, setForceError] = useState(false)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setResult('送信しました: ' + JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))))
      }}
    >
      <Stack gap={4}>
        <Field label="氏名">
          <Input
            name="name"
            autoComplete="name"
            placeholder="山田 太郎"
            value={name}
            onValueChange={(value) => {
              setName(value)
              // フリガナの値（state）を書き換えるだけで、フリガナの検証は自動でやり直される
              setKana(toKana(value))
            }}
          />
        </Field>
        <Field
          label="フリガナ"
          hint="氏名を入力すると、自動で入ります（手で直せます）"
          validate={validateKana}
          error={forceError && !kana ? KANA_MISSING : undefined}
        >
          <Input name="kana" placeholder="ヤマダ タロウ" value={kana} onValueChange={setKana} />
        </Field>
        <Stack direction="horizontal" gap={2} wrap>
          <Button onClick={() => setForceError(true)}>フリガナをエラーにする</Button>
          <Button onClick={() => setForceError(false)}>エラーの表示を消す</Button>
          <Button type="submit" variant="primary">
            登録
          </Button>
        </Stack>
        <output aria-live="polite">{result}</output>
      </Stack>
    </form>
  )
}
