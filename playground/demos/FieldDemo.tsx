import { useState, type FormEvent } from 'react'
import { Button } from '../../src'
import { Field, type FieldValue } from '../../src'
import { Input } from '../../src'
import { Textarea } from '../../src'

export const title = 'Field'

const STACK = { display: 'grid', gap: 16, maxWidth: 480 } as const
const KANA: Record<string, string> = { 山: 'ヤマ', 田: 'ダ', 太: 'タ', 郎: 'ロウ', ' ': ' ' }

/** 送信した内容を表示するフォーム */
function DemoForm({ children }: { children: React.ReactNode }) {
  const [result, setResult] = useState('')
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setResult(`送信しました: ${JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))}`)
  }
  return (
    <form style={STACK} onSubmit={onSubmit}>
      {children}
      <div className="pg-row">
        <Button type="submit" variant="primary">
          送信
        </Button>
        <Button type="reset">リセット</Button>
      </div>
      <output aria-live="polite">{result}</output>
    </form>
  )
}

const corporateEmail = (value: FieldValue) => {
  if (!value) return '必須です。'
  if (!String(value).endsWith('@example.com')) return '社用アドレス（@example.com）を入力してください。'
  return null
}

function KanaExample() {
  const [name, setName] = useState('')
  const [kana, setKana] = useState('')
  const onName = (value: string) => {
    setName(value)
    // 実際は Autokana.js などで作る。ここでは小さな変換表で代わりにする
    setKana([...value].map((c) => KANA[c] ?? '').join(''))
  }
  return (
    <DemoForm>
      <Field label="氏名">
        <Input name="name" autoComplete="name" placeholder="山田 太郎" value={name} onValueChange={onName} />
      </Field>
      <Field
        label="フリガナ"
        hint="氏名を入力すると、自動で入ります（手で直せます）"
        validate={(v) => (v ? null : 'フリガナを入力してください。')}
      >
        <Input name="kana" placeholder="ヤマダ タロウ" value={kana} onValueChange={setKana} />
      </Field>
    </DemoForm>
  )
}

export default function FieldDemo() {
  return (
    <>
      <h3>ラベルとヒント</h3>
      <div style={STACK}>
        <Field label="メールアドレス" hint="社用アドレスを入力してください">
          <Input type="email" name="email" autoComplete="email" />
        </Field>
      </div>

      <h3>必須とエラー（送信すると検証メッセージが出る）</h3>
      <DemoForm>
        <Field label="お名前" required>
          <Input name="name" autoComplete="name" />
        </Field>
        <Field label="メールアドレス" required hint="例: taro@example.com">
          <Input type="email" name="email" autoComplete="email" />
        </Field>
        <Field label="ご意見" required>
          <Textarea name="comment" />
        </Field>
      </DemoForm>

      <h3>サーバー側のエラー（error）</h3>
      <div style={STACK}>
        <Field label="ユーザー名" error="このユーザー名はすでに使われています">
          <Input name="username" defaultValue="taro" />
        </Field>
      </div>

      <h3>独自の検証（validate）</h3>
      <DemoForm>
        <Field label="メールアドレス" hint="社用アドレス（@example.com）を入力してください" validate={corporateEmail}>
          <Input type="email" name="email" autoComplete="email" />
        </Field>
      </DemoForm>

      <h3>1 つの Field に複数の部品（姓と名）</h3>
      <DemoForm>
        <Field label="氏名" hint="姓と名を入力してください" validate={(v) => (v ? null : '姓と名を入力してください。')}>
          <div className="pg-row">
            <Input name="last_name" aria-label="姓" placeholder="山田" autoComplete="family-name" />
            <Input name="first_name" aria-label="名" placeholder="太郎" autoComplete="given-name" />
          </div>
        </Field>
      </DemoForm>

      <h3>外から値を入れる（氏名からフリガナを自動入力）</h3>
      <KanaExample />
    </>
  )
}
