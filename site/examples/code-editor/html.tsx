// title: HTML の色分けと行番号
import { Field } from '@hidemikimura/jimble-ui-react'
import { CodeEditor, type CodeEditorVariable } from '@hidemikimura/jimble-ui-react/code-editor'

const VARIABLES: CodeEditorVariable[] = [
  { name: 'customer_name', label: '顧客名' },
  { name: 'shop_url', label: 'ショップの URL' },
]

const INITIAL = [
  '<p>{{customer_name}} 様</p>',
  '<p>ご注文ありがとうございます。</p>',
  '<a href="{{shop_url}}">ショップを開く</a>',
].join('\n')

export default function Example() {
  return (
    <Field label="メールの HTML">
      <CodeEditor language="html" lineNumbers rows={6} variables={VARIABLES} defaultValue={INITIAL} />
    </Field>
  )
}
