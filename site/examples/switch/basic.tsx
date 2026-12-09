// title: 基本とサイズ
import { Stack, Switch } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Stack gap={2}>
      <Switch name="notify" defaultChecked>
        通知を受け取る
      </Switch>
      <Switch name="dark" size="sm">
        ダークモード（小）
      </Switch>
      <Switch name="beta" size="lg" disabled>
        ベータ機能（無効）
      </Switch>
    </Stack>
  )
}
