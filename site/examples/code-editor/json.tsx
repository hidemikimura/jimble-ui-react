// title: JSON（読み取り専用）
import { Field } from '@hidemikimura/jimble-ui-react'
import { CodeEditor } from '@hidemikimura/jimble-ui-react/code-editor'

const PAYLOAD = JSON.stringify({ event: 'order.created', id: 10001, paid: true }, null, 2)

export default function Example() {
  return (
    <Field label="Webhook の送信内容" hint="変更するには、管理者に連絡してください">
      <CodeEditor language="json" readOnly rows={5} defaultValue={PAYLOAD} />
    </Field>
  )
}
