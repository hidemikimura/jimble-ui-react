// title: 重ねて並べる（max を超えた分は「+N」）
import { Avatar, AvatarGroup } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <AvatarGroup label="担当者" max={3}>
      <Avatar name="佐藤 花子" />
      <Avatar name="鈴木 一郎" />
      <Avatar name="高橋 次郎" />
      <Avatar name="田中 三郎" />
      <Avatar name="伊藤 四郎" />
    </AvatarGroup>
  )
}
