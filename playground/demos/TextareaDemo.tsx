import { Field } from '../../src'
import { Textarea } from '../../src'

export const title = 'Textarea'

export default function TextareaDemo() {
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 480 }}>
      <Field label="コメント" hint="Enter は改行です">
        <Textarea name="comment" rows={3} />
      </Field>
      <Field label="自動で伸びる（autosize）">
        <Textarea name="note" rows={2} autosize />
      </Field>
      <Field label="200 文字まで" hint="maxLength で上限を付けられます">
        <Textarea name="limited" maxLength={200} />
      </Field>
    </div>
  )
}
