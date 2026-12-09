// title: 基本（現在のページ・折りたたみのグループ）
import { NavGroup, NavItem, SidebarNav } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <div style={{ width: '16rem' }}>
      <SidebarNav>
        <NavItem href="#" current>
          ダッシュボード
        </NavItem>
        <NavItem href="#">注文</NavItem>
        <NavItem href="#">顧客</NavItem>
        <NavGroup label="設定">
          <NavItem href="#">プロフィール</NavItem>
          <NavItem href="#">チーム</NavItem>
          <NavItem href="#">請求</NavItem>
        </NavGroup>
      </SidebarNav>
    </div>
  )
}
