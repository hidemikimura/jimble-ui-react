// title: タグと大きさ
import { Stack, Tag, TagGroup } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={3}>
      <TagGroup label="付けたラベル">
        <Tag>請求書</Tag>
        <Tag>要確認</Tag>
        <Tag>2026年度</Tag>
      </TagGroup>
      <TagGroup label="付けたラベル（小）">
        <Tag size="sm">請求書</Tag>
        <Tag size="sm" removable>
          要確認
        </Tag>
      </TagGroup>
    </Stack>
  )
}
