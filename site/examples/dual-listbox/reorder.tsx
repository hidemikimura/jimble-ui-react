// title: 並べ替え（reorderable）
import { useState } from 'react'
import { DualListbox, Field, Stack, type DualListboxItem } from '@hidemikimura/jimble-ui-react'

const COLUMNS: DualListboxItem[] = [
  { value: 'id', label: 'ID' },
  { value: 'name', label: '名前' },
  { value: 'email', label: 'メールアドレス' },
  { value: 'status', label: '状態' },
  { value: 'created', label: '登録日' },
  { value: 'plan', label: 'プラン' },
]

export default function Example() {
  const [columns, setColumns] = useState<string[]>(['name', 'email', 'status'])
  return (
    <Stack gap={2}>
      <Field label="表示する列と順番" hint="右の一覧で、ドラッグ・Alt + ↑↓・「上へ」「下へ」ボタンで順番を変えられます">
        <DualListbox
          name="columns"
          options={COLUMNS}
          reorderable
          availableLabel="使える列"
          selectedLabel="表示する列（この順）"
          value={columns}
          onValueChange={setColumns}
        />
      </Field>
      <output aria-live="polite">順番: {columns.join(' → ') || '（なし）'}</output>
    </Stack>
  )
}
