import { useState, type FormEvent } from 'react'
import { Button } from '../../src'
import { Field } from '../../src'
import { Option, Select } from '../../src'

export const title = 'Select'

export default function SelectDemo() {
  const [submitted, setSubmitted] = useState('')
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))))
  }
  return (
    <>
      {/* 基本（Field と組み合わせる） */}
      <div className="pg-stack">
        <Field label="プラン" hint="あとから変更できます">
          <Select name="plan" placeholder="プランを選択">
            <Option value="free">無料</Option>
            <Option value="pro">Pro</Option>
            <Option value="biz" disabled>
              Business（準備中）
            </Option>
            <Option value="ent">Enterprise</Option>
          </Select>
        </Field>
        <Field label="都道府県" required>
          <Select name="pref" defaultValue="tokyo">
            <Option value="hokkaido">北海道</Option>
            <Option value="tokyo">東京都</Option>
            <Option value="osaka">大阪府</Option>
            <Option value="fukuoka">福岡県</Option>
          </Select>
        </Field>
      </div>

      {/* フォームの送信とリセット */}
      <form className="pg-stack" onSubmit={handleSubmit} onReset={() => setSubmitted('')}>
        <Field label="役割" required>
          <Select name="role" placeholder="選択してください">
            <Option value="admin">管理者</Option>
            <Option value="editor">編集者</Option>
            <Option value="viewer">閲覧者</Option>
          </Select>
        </Field>
        <div className="pg-row">
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </div>
        <output aria-live="polite">{submitted}</output>
      </form>

      {/* サイズと無効 */}
      <div className="pg-stack">
        <Select aria-label="小" size="sm" placeholder="小">
          <Option value="a">A</Option>
        </Select>
        <Select aria-label="大" size="lg" placeholder="大">
          <Option value="a">A</Option>
        </Select>
        <Select aria-label="無効" disabled defaultValue="a">
          <Option value="a">無効な状態</Option>
        </Select>
      </div>
    </>
  )
}
