// title: 無効・読み取り専用
import { Input, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={2}>
      <Input aria-label="無効" disabled defaultValue="変更できません" />
      <Input aria-label="読み取り専用" readOnly defaultValue="コピーはできます" />
    </Stack>
  )
}
