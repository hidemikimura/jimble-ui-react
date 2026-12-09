// title: フォームの送信とリセット
import { useState, type CSSProperties } from 'react'
import { Button, DualListbox, Field, Stack, type DualListboxItem } from '@hidemikimura/jimble-ui-react'

const ROLES: DualListboxItem[] = [
  { value: 'admin', label: '管理者' },
  { value: 'editor', label: '編集者' },
  { value: 'viewer', label: '閲覧者' },
  { value: 'billing', label: '請求担当' },
]

const compact = { '--jimble-dual-listbox-height': '10rem' } as CSSProperties

export default function Example() {
  const [result, setResult] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setResult(JSON.stringify(new FormData(e.currentTarget).getAll('roles')))
      }}
      onReset={() => setResult('')}
    >
      <Stack gap={4}>
        <Field label="付与する権限" required>
          <DualListbox name="roles" options={ROLES} defaultValue={['viewer']} style={compact} />
        </Field>
        <Stack direction="horizontal" gap={2}>
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </Stack>
        <output aria-live="polite">{result}</output>
      </Stack>
    </form>
  )
}
