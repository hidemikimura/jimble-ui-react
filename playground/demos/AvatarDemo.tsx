import { Stack } from '../../src'
import { Avatar, AvatarGroup } from '../../src'

export const title = 'Avatar'

export default function AvatarDemo() {
  return (
    <div className="pg-stack">
      <Stack direction="horizontal" gap={3} align="center">
        <Avatar name="佐藤 花子" size="sm" />
        <Avatar name="Hanako Sato" />
        <Avatar name="鈴木 一郎" size="lg" />
        <Avatar name="開発部" shape="square" />
        {/* 読めない画像は頭文字に戻る */}
        <Avatar name="田中 三郎" src="data:image/png;base64,AAAA" />
      </Stack>
      <AvatarGroup label="担当者" max={3}>
        <Avatar name="佐藤 花子" />
        <Avatar name="鈴木 一郎" />
        <Avatar name="高橋 次郎" />
        <Avatar name="田中 三郎" />
        <Avatar name="伊藤 四郎" />
      </AvatarGroup>
      <Stack direction="horizontal" gap={2} align="center">
        <Avatar name="佐藤 花子" size="sm" decorative />
        <span>佐藤 花子</span>
      </Stack>
    </div>
  )
}
