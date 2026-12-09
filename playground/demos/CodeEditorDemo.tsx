import { useRef } from 'react'
import { Button, DropdownMenu, Field, MenuItem } from '../../src'
// コードエディタは重いので、全部入りとは別の入口から読み込む
import { CodeEditor, type CodeEditorHandle, type CodeEditorVariable } from '../../src/components/code-editor'

export const title = 'CodeEditor'

// 変数は描画のたびに作り直さないよう、外で定義する（name は文書に書く名前、label はチップと候補に出す名前）
const MAIL_VARIABLES: readonly CodeEditorVariable[] = [
  { name: 'customer_name', label: '顧客名' },
  { name: 'order_id', label: '注文番号', description: '#10001 の形式' },
  { name: 'delivery_date', label: 'お届け予定日' },
  { name: 'shop_url', label: 'ショップの URL' },
]
const HTML_VARIABLES: readonly CodeEditorVariable[] = [
  { name: 'customer_name', label: '顧客名' },
  { name: 'shop_url', label: 'ショップの URL' },
]

export default function CodeEditorDemo() {
  const editor = useRef<CodeEditorHandle>(null)
  return (
    <div className="pg-stack" style={{ maxWidth: 640 }}>
      {/* 変数の挿入と補完 */}
      <Field label="通知メールの本文" hint="{{ を入力するか Ctrl+Space で、変数を補完できます">
        <CodeEditor
          ref={editor}
          name="body"
          rows={5}
          variables={MAIL_VARIABLES}
          defaultValue={'{{customer_name}} 様\n\nご注文（{{order_id}}）を承りました。\nお届け予定日: {{delivery_date}}'}
        />
      </Field>
      <div>
        <DropdownMenu
          trigger={<Button size="sm">変数を挿入</Button>}
          // メニューで選んだ変数を、カーソルの位置に挿入する
          onSelect={(value) => editor.current?.insertVariable(value)}
        >
          {MAIL_VARIABLES.map((v) => (
            <MenuItem key={v.name} value={v.name}>
              {v.label}
            </MenuItem>
          ))}
        </DropdownMenu>
      </div>

      {/* HTML の色分けと行番号 */}
      <Field label="メールの HTML">
        <CodeEditor
          language="html"
          lineNumbers
          rows={6}
          variables={HTML_VARIABLES}
          defaultValue={
            '<p>{{customer_name}} 様</p>\n<p>ご注文ありがとうございます。</p>\n<a href="{{shop_url}}">ショップを開く</a>'
          }
        />
      </Field>

      {/* JSON（読み取り専用） */}
      <Field label="Webhook の送信内容" hint="変更するには、管理者に連絡してください">
        <CodeEditor
          language="json"
          readOnly
          rows={5}
          defaultValue={'{\n  "event": "order.created",\n  "id": 10001,\n  "paid": true\n}'}
        />
      </Field>
    </div>
  )
}
