// title: ルーターと組み合わせる（render）
import { useState, type MouseEvent } from 'react'
import { NavItem, SidebarNav, type NavItemLinkProps } from '@hidemikimura/jimble-ui-react'

// ルーターのリンクの代わり（react-router なら <Link {...props} to={to} /> を返す）
function RouterLink({ to, navigate, ...props }: NavItemLinkProps & { to: string; navigate: (to: string) => void }) {
  const { ref: _ref, href: _href, ...rest } = props
  return (
    <a
      {...rest}
      href={to}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        event.preventDefault()
        navigate(to)
      }}
    />
  )
}

const pages = [
  { to: '/dashboard', label: 'ダッシュボード' },
  { to: '/orders', label: '注文' },
  { to: '/customers', label: '顧客' },
]

export default function Example() {
  const [path, setPath] = useState('/dashboard')
  return (
    <div style={{ width: '16rem' }}>
      <SidebarNav label="ルーターの例">
        {pages.map((page) => (
          <NavItem
            key={page.to}
            current={path === page.to}
            render={(props) => <RouterLink {...props} to={page.to} navigate={setPath} />}
          >
            {page.label}
          </NavItem>
        ))}
      </SidebarNav>
      <p>今のパス: {path}</p>
    </div>
  )
}
