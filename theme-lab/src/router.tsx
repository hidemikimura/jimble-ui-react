// 小さなルーター（History API）。React 版の jimble-ui には router が無いので、theme-lab の中だけで使う。
// アプリでは react-router などを使い、SidebarNav の NavItem には `render` でリンクを渡す。
import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react'

const EVENT = 'lab-navigate'

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  window.addEventListener(EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(EVENT, onChange)
  }
}

const currentPath = () => location.pathname.replace(/\/$/, '') || '/'

/** いまのパス（末尾の / を除く） */
export function usePath(): string {
  return useSyncExternalStore(subscribe, currentPath, () => '/')
}

/** ページを移る（履歴に積む） */
export function navigate(path: string): void {
  if (path === currentPath()) return
  history.pushState(null, '', path)
  window.dispatchEvent(new Event(EVENT))
  window.scrollTo(0, 0)
}

/** `/orders/:id` のようなパターンに合えば、パラメーターを返す */
export function matchPath(pattern: string, path: string): Record<string, string> | null {
  const names: string[] = []
  const re = new RegExp(
    `^${pattern.replace(/:(\w+)/g, (_, n: string) => {
      names.push(n)
      return '([^/]+)'
    })}$`,
  )
  const m = re.exec(path)
  if (!m) return null
  return Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(m[i + 1]!)]))
}

const isPlainClick = (e: MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.defaultPrevented

/** 同じサイトの中を移るリンク。修飾キーつきのクリック（新しいタブなど）は、ブラウザに任せる */
export function Link({ href = '/', onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      {...rest}
      href={href}
      onClick={(e) => {
        onClick?.(e)
        if (!isPlainClick(e) || rest.target) return
        e.preventDefault()
        navigate(href)
      }}
    />
  )
}
