// title: サイズと無効
import { Option, Select, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={2}>
      <Select aria-label="小" size="sm" placeholder="小">
        <Option value="a">A</Option>
      </Select>
      <Select aria-label="大" size="lg" placeholder="大">
        <Option value="a">A</Option>
      </Select>
      <Select aria-label="無効" disabled defaultValue="a">
        <Option value="a">無効な状態</Option>
      </Select>
    </Stack>
  )
}
