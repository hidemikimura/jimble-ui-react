import { useState } from 'react'
import { Badge } from '../../src'
import { Icon } from '../../src'
import { NavGroup, NavItem, SidebarNav } from '../../src'
import { cog6Tooth, home, inbox, shoppingCart, users } from '../../src/icons'

export const title = 'SidebarNav'

const PAGES = ['dash', 'orders', 'customers', 'inbox', 'profile', 'team', 'billing'] as const
type Page = (typeof PAGES)[number]

function Nav({ compact, current, go }: { compact?: boolean; current: Page; go: (p: Page) => void }) {
  // ルーターの代わりに onClick で現在のページを切り替える（実際のアプリでは render でルーターの Link を使う）
  const item = (page: Page) => ({
    href: `#sidebarnav-${page}`,
    current: current === page,
    onClick: (e: React.MouseEvent) => {
      e.preventDefault()
      go(page)
    },
  })
  return (
    <SidebarNav compact={compact}>
      <NavItem {...item('dash')} icon={<Icon icon={home} />}>
        ダッシュボード
      </NavItem>
      <NavItem {...item('orders')} icon={<Icon icon={shoppingCart} />}>
        注文
      </NavItem>
      <NavItem {...item('customers')} icon={<Icon icon={users} />}>
        顧客
      </NavItem>
      <NavItem {...item('inbox')} icon={<Icon icon={inbox} />} badge={<Badge variant="primary">3</Badge>}>
        受信箱
      </NavItem>
      <NavGroup label="設定" icon={<Icon icon={cog6Tooth} />}>
        <NavItem {...item('profile')}>プロフィール</NavItem>
        <NavItem {...item('team')}>チーム</NavItem>
        <NavItem {...item('billing')}>請求</NavItem>
      </NavGroup>
      <NavGroup label="その他">
        <NavItem href="https://example.com" target="_blank">
          ヘルプ
        </NavItem>
        <NavItem onClick={() => alert('ログアウト')}>ログアウト</NavItem>
      </NavGroup>
    </SidebarNav>
  )
}

export default function SidebarNavDemo() {
  const [current, setCurrent] = useState<Page>('dash')
  return (
    <div className="pg-row" style={{ alignItems: 'flex-start' }}>
      <div style={{ width: '16rem' }}>
        <Nav current={current} go={setCurrent} />
      </div>
      <div style={{ width: '4rem' }}>
        <Nav compact current={current} go={setCurrent} />
      </div>
    </div>
  )
}
