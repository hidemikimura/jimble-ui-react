import { useState } from 'react'
import { AppShell } from '../../src'
import { Card } from '../../src'
import { Icon } from '../../src'
import { NavGroup, NavItem, SidebarNav } from '../../src'
import { chartBar, cog6Tooth, home, shoppingCart, users } from '../../src/icons'

export const title = 'AppShell'

export default function AppShellDemo() {
  // 状態の保存はアプリの役目（ここでは state に持つだけ）
  const [collapsed, setCollapsed] = useState(false)
  return (
    <>
      <p>
        遊び場のページを乗っ取らないよう、枠の中に置いている（画面幅の判定はウィンドウの幅。48rem 未満でドロワーになる）。
        細い表示: {collapsed ? 'はい' : 'いいえ'}
      </p>
      <div style={{ height: 560, overflow: 'auto', border: '1px solid #ccc', borderRadius: 8 }}>
        <AppShell
          style={{ minHeight: '100%' }}
          sidebarCollapsible
          sidebarCollapsed={collapsed}
          onSidebarToggle={setCollapsed}
          header={<strong>jimble 管理画面</strong>}
          sidebar={
            <SidebarNav>
              <NavItem href="#appshell" current icon={<Icon icon={home} />}>
                ダッシュボード
              </NavItem>
              <NavItem href="#appshell" icon={<Icon icon={shoppingCart} />}>
                注文
              </NavItem>
              <NavItem href="#appshell" icon={<Icon icon={users} />}>
                顧客
              </NavItem>
              <NavItem href="#appshell" icon={<Icon icon={chartBar} />}>
                レポート
              </NavItem>
              <NavGroup label="設定" icon={<Icon icon={cog6Tooth} />}>
                <NavItem href="#appshell">プロフィール</NavItem>
                <NavItem href="#appshell">チーム</NavItem>
              </NavGroup>
            </SidebarNav>
          }
        >
          <h1 style={{ margin: 0, fontSize: '1.25rem' }}>ダッシュボード</h1>
          <Card style={{ marginTop: '1rem' }}>
            ヘッダー左のボタンで、サイドバーを細くできます。細いときも、マウスを重ねると項目名と子項目が出ます。
          </Card>
          {Array.from({ length: 8 }, (_, i) => (
            <Card key={i} style={{ marginTop: '1rem' }}>
              本文のカード {i + 1}
            </Card>
          ))}
        </AppShell>
      </div>
    </>
  )
}
