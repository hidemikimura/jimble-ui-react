// title: 頭文字・画像・大きさ・形
import { Avatar, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack direction="horizontal" gap={3} align="center">
      <Avatar name="佐藤 花子" size="sm" />
      <Avatar name="Hanako Sato" />
      <Avatar name="鈴木 一郎" size="lg" />
      <Avatar name="開発部" shape="square" />
      {/* 読めない画像は、頭文字に戻る */}
      <Avatar name="田中 三郎" src="data:image/png;base64,AAAA" />
    </Stack>
  )
}
