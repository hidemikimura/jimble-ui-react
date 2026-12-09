import { Switch } from '../../src'

export const title = 'Switch'

export default function SwitchDemo() {
  return (
    <>
      <h3>基本とサイズ</h3>
      <div className="pg-stack">
        <Switch name="notify" defaultChecked>
          通知を受け取る
        </Switch>
        <Switch name="dark" size="sm">
          ダークモード（小）
        </Switch>
        <Switch name="beta" size="lg" disabled>
          ベータ機能（無効）
        </Switch>
      </div>
    </>
  )
}
