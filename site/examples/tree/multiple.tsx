// title: チェックボックスで複数を選び、フォームで送る（selection="multiple"）
import { useState } from 'react'
import { Button, Field, Stack, Tree, TreeItem } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [result, setResult] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setResult(JSON.stringify(new FormData(e.currentTarget).getAll('category')))
      }}
      onReset={() => setResult('')}
    >
      <Stack gap={3}>
        <Field label="表示するカテゴリ" hint="親を付けると、中のカテゴリがすべて付きます" required>
          <Tree name="category" selection="multiple" checkedValues="leaves" defaultValue={['veg']}>
            <TreeItem label="食品" value="food" defaultExpanded>
              <TreeItem label="野菜" value="veg" />
              <TreeItem label="果物" value="fruit">
                <TreeItem label="りんご" value="apple" />
                <TreeItem label="みかん" value="orange" />
              </TreeItem>
            </TreeItem>
            <TreeItem label="家電" value="appliance" />
          </Tree>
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
