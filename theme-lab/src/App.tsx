import { useEffect, useState } from 'react'
import {
  AppShell,
  Button,
  DropdownMenu,
  Icon,
  MenuItem,
  NavGroup,
  NavItem,
  Option,
  Select,
  SidebarNav,
  Toaster,
  toast,
} from '@hidemikimura/jimble-ui-react'
import { Link, matchPath, navigate, usePath } from './router'
import { NAV, ROUTES, isCurrent } from './routes'
import { NotFound } from './pages/NotFound'
import { SCHEME_EVENT, SCHEME_SETTINGS, schemeSetting, setScheme, type SchemeSetting } from './scheme'
import { Tuner } from './Tuner'

const COLLAPSED_KEY = 'lab-sidebar-collapsed'

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === 'true'
  } catch {
    return false // 保存できない環境では、広い表示のまま
  }
}

function saveCollapsed(collapsed: boolean) {
  try {
    localStorage.setItem(COLLAPSED_KEY, String(collapsed))
  } catch {
    // 保存できなくても、切り替えは動く
  }
}

function findRoute(path: string) {
  for (const route of ROUTES) {
    const params = matchPath(route.path, path)
    if (params) return { route, params }
  }
  return null
}

export function App() {
  const path = usePath()
  const found = findRoute(path)
  const title = found?.route.title ?? 'ページが見つかりません'
  const [scheme, setSchemeState] = useState<SchemeSetting>(schemeSetting)

  // テーマ調整の「ライトからダークを作る」などがモードを変えたときも、選択の表示を合わせる
  useEffect(() => {
    const sync = () => setSchemeState(schemeSetting())
    window.addEventListener(SCHEME_EVENT, sync)
    return () => window.removeEventListener(SCHEME_EVENT, sync)
  }, [])

  useEffect(() => {
    document.title = `${title} | jimble-ui テーマ`
  }, [title])

  const page = found ? <found.route.Page key={path} params={found.params} /> : <NotFound />

  return (
    <>
      {found?.route.bare ? (
        <main>{page}</main>
      ) : (
        <AppShell
          sidebarCollapsible
          defaultSidebarCollapsed={readCollapsed()}
          onSidebarToggle={saveCollapsed}
          header={
            <>
              <Link className="brand" href="/">
                jimble 管理画面
              </Link>
              <span className="header-spacer" />
              <Select
                className="scheme"
                size="sm"
                aria-label="表示（ライト・ダーク）"
                value={scheme}
                onValueChange={(v) => setScheme(v as SchemeSetting)}
              >
                {SCHEME_SETTINGS.map(([label, value]) => (
                  <Option key={value} value={value}>
                    {label}
                  </Option>
                ))}
              </Select>
              <DropdownMenu
                className="user-menu"
                trigger={
                  <Button size="sm" variant="ghost">
                    山田 太郎
                  </Button>
                }
                onSelect={(value) => {
                  if (value === 'login') navigate('/login')
                  else toast({ message: 'プロフィールは、サンプルでは開けません', variant: 'info' })
                }}
              >
                <MenuItem value="profile">プロフィール</MenuItem>
                <MenuItem value="login">ログアウト</MenuItem>
              </DropdownMenu>
            </>
          }
          sidebar={
            <SidebarNav label="メインメニュー">
              {NAV.map((g) => (
                <NavGroup key={g.group} label={g.group} defaultOpen>
                  {g.items.map((item) => (
                    <NavItem
                      key={item.path}
                      href={item.path}
                      current={isCurrent(item.path, path)}
                      icon={<Icon icon={item.icon} />}
                      render={(props) => <Link {...props} />}
                    >
                      {item.label}
                    </NavItem>
                  ))}
                </NavGroup>
              ))}
            </SidebarNav>
          }
        >
          {page}
        </AppShell>
      )}
      <Tuner />
      <Toaster />
    </>
  )
}
