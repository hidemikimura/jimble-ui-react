import { useState, type FormEvent } from 'react'
import { Button, Field } from '../../src'
import { ColorInput } from '../../src'

export const title = 'ColorInput'

// 元の site/examples/color-input/*.html と同じ例
export default function ColorInputDemo() {
  const [submitted, setSubmitted] = useState('')
  const [controlled, setControlled] = useState('#4f46e5')
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))))
  }
  return (
    <>
      {/* 基本（Field と組み合わせる） */}
      <div className="pg-stack">
        <Field label="テーマ色" hint="例: #4f46e5">
          <ColorInput name="theme" defaultValue="#4f46e5" />
        </Field>
        <Field label="ラベルの色">
          <ColorInput name="label" />
        </Field>
      </div>

      {/* フォームの送信とリセット */}
      <form className="pg-stack" onSubmit={handleSubmit} onReset={() => setSubmitted('')}>
        <Field label="ブランドカラー" required>
          <ColorInput name="brand" defaultValue="#0d9488" />
        </Field>
        <div className="pg-row">
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </div>
        <output aria-live="polite">{submitted}</output>
      </form>

      {/* 候補の色を差し替える */}
      <Field label="ステータスの色">
        <ColorInput name="status" defaultValue="#16a34a" presets="#16a34a #d97706 #dc2626 #0284c7 #6b7280" />
      </Field>

      {/* 透明度も選ぶ（alpha） */}
      <div className="pg-stack">
        <Field label="ハイライトの色" hint="透けた色は #rrggbbaa で送信されます">
          <ColorInput name="highlight" alpha defaultValue="#facc1580" />
        </Field>
        <Field label="帯の色">
          <ColorInput
            name="band"
            alpha
            defaultValue="#4f46e5"
            presets="#4f46e5 #4f46e5b3 #4f46e566 #4f46e51a #00000080 #ffffff80"
          />
        </Field>
      </div>

      {/* 制御（value + onValueChange） */}
      <div className="pg-stack">
        <Field label="制御された色">
          <ColorInput value={controlled} onValueChange={setControlled} />
        </Field>
        <output>{controlled || '（未選択）'}</output>
      </div>
    </>
  )
}
