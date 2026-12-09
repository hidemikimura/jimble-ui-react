// title: 基本
import { Checkbox, Stack } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={2}>
      <Checkbox name="agree" required>
        利用規約に同意する
      </Checkbox>
      <Checkbox name="news" defaultChecked>
        お知らせを受け取る
      </Checkbox>
      <Checkbox name="off" disabled>
        選べない項目
      </Checkbox>
    </Stack>
  )
}
