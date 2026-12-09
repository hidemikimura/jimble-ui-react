// title: 前後の装飾（prefix / suffix）
import { Input, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={2}>
      <Input aria-label="金額" type="number" placeholder="0" prefix={<span aria-hidden="true">¥</span>} suffix="円" />
      <Input aria-label="ウェブサイト" placeholder="example.com" prefix="https://" />
    </Stack>
  )
}
