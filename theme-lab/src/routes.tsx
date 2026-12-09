// 画面の一覧。デザイナーが見る順に並べてある（サイドバーも、ここから作る）
import type { ComponentType } from 'react'
import { documentText, eye, home, lockClosed, pencilSquare, queueList, squares2x2, tableCells } from '@hidemikimura/jimble-ui-react/icons'
import type { IconDef } from '@hidemikimura/jimble-ui-react'
import { Components } from './pages/Components'
import { Contrast } from './pages/Contrast'
import { Dashboard } from './pages/Dashboard'
import { Forms } from './pages/Forms'
import { KanbanPage } from './pages/KanbanPage'
import { Login } from './pages/Login'
import { OrderDetail } from './pages/OrderDetail'
import { Orders } from './pages/Orders'

export interface PageProps {
  /** パスのパラメーター（`/orders/:id` の id など） */
  params: Record<string, string>
}

export interface Route {
  path: string
  title: string
  Page: ComponentType<PageProps>
  /** ヘッダーとサイドバーを隠す（ログイン画面） */
  bare?: boolean
}

export const ROUTES: Route[] = [
  { path: '/', title: 'ダッシュボード', Page: Dashboard },
  { path: '/orders', title: '注文の一覧', Page: Orders },
  { path: '/orders/:id', title: '注文の詳細', Page: OrderDetail },
  { path: '/forms', title: '入力フォーム', Page: Forms },
  { path: '/kanban', title: 'かんばん', Page: KanbanPage },
  { path: '/components', title: '部品一覧', Page: Components },
  { path: '/contrast', title: 'コントラスト', Page: Contrast },
  { path: '/login', title: 'ログイン', Page: Login, bare: true },
]

export interface NavEntry {
  path: string
  label: string
  icon: IconDef
}

export const NAV: { group: string; items: NavEntry[] }[] = [
  {
    group: '画面の例',
    items: [
      { path: '/', label: 'ダッシュボード', icon: home },
      { path: '/orders', label: '注文の一覧', icon: tableCells },
      { path: '/orders/1048', label: '注文の詳細', icon: documentText },
      { path: '/forms', label: '入力フォーム', icon: pencilSquare },
      { path: '/kanban', label: 'かんばん', icon: queueList },
      { path: '/login', label: 'ログイン', icon: lockClosed },
    ],
  },
  {
    group: '確認用',
    items: [
      { path: '/components', label: '部品一覧', icon: squares2x2 },
      { path: '/contrast', label: 'コントラスト', icon: eye },
    ],
  },
]

/** サイドバーで「いま」にする項目（注文の詳細は、どの注文でも同じ項目） */
export const isCurrent = (path: string, here: string) =>
  path === here || (path !== '/' && path.startsWith('/orders/') && here.startsWith('/orders/'))
