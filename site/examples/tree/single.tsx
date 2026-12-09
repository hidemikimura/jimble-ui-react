// title: 1 つを選ぶ（selection="single"）
import { useState } from 'react'
import { Stack, Tree, TreeItem } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  const [values, setValues] = useState<string[]>(['sales'])
  return (
    <Stack gap={3}>
      <Tree aria-label="部署" selection="single" value={values} onValueChange={setValues}>
        <TreeItem label="本社" value="hq" defaultExpanded>
          <TreeItem label="営業部" value="sales" />
          <TreeItem label="開発部" value="dev">
            <TreeItem label="フロントエンド" value="fe" />
            <TreeItem label="サーバー" value="be" />
          </TreeItem>
        </TreeItem>
        <TreeItem label="大阪支社" value="osaka" />
      </Tree>
      <output aria-live="polite">選択: {values.join(', ')}</output>
    </Stack>
  )
}
