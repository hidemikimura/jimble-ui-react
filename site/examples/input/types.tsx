// title: 種類（type）
import { Input, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={2}>
      <Input aria-label="メール" type="email" placeholder="taro@example.com" />
      <Input aria-label="パスワード" type="password" placeholder="8 文字以上" minLength={8} />
      <Input aria-label="検索" type="search" placeholder="キーワード" />
      <Input aria-label="数量" type="number" min={0} max={99} defaultValue="1" />
    </Stack>
  )
}
