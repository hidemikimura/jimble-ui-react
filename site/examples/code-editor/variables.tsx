// title: 変数の挿入と補完
import { useRef } from 'react'
import { Button, DropdownMenu, Field, MenuItem, Stack } from '@hidemikimura/jimble-ui-react'
import { CodeEditor, type CodeEditorHandle, type CodeEditorVariable } from '@hidemikimura/jimble-ui-react/code-editor'

// name は文書に書く名前、label はチップと候補に出す名前
const VARIABLES: CodeEditorVariable[] = [
  { name: 'customer_name', label: '顧客名' },
  { name: 'order_id', label: '注文番号', description: '#10001 の形式' },
  { name: 'delivery_date', label: 'お届け予定日' },
  { name: 'shop_url', label: 'ショップの URL' },
]

const INITIAL = '{{customer_name}} 様\n\nご注文（{{order_id}}）を承りました。\nお届け予定日: {{delivery_date}}'

export default function Example() {
  const editor = useRef<CodeEditorHandle>(null)
  return (
    <Stack gap={2} align="start">
      <Field label="通知メールの本文" hint="{{ を入力するか Ctrl+Space で、変数を補完できます">
        <CodeEditor ref={editor} name="body" rows={5} variables={VARIABLES} defaultValue={INITIAL} />
      </Field>
      {/* メニューで選んだ変数を、カーソルの位置に挿入する */}
      <DropdownMenu trigger={<Button size="sm">変数を挿入</Button>} onSelect={(value) => editor.current?.insertVariable(value)}>
        {VARIABLES.map((v) => (
          <MenuItem key={v.name} value={v.name}>
            {v.label}
          </MenuItem>
        ))}
      </DropdownMenu>
    </Stack>
  )
}
