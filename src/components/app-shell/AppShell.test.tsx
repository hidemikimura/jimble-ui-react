import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { setLocale } from '../../i18n'
import { home } from '../../icons/generated'
import en from '../../locales/en'
import { Icon } from '../icon/Icon'
import { NavGroup, NavItem, SidebarNav } from '../sidebar-nav'
import { AppShell, type AppShellProps } from '.'
import { PEEK_CLOSE_DELAY, PEEK_OPEN_DELAY, WIDE_QUERY } from './use-app-shell'

// ---- matchMedia の差し替え（広い / 狭い画面） ----
const originalMatchMedia = window.matchMedia
let wideMatches = false
const listeners = new Set<() => void>()

function installMatchMedia(wide: boolean) {
  wideMatches = wide
  window.matchMedia = ((query: string) =>
    ({
      get matches() {
        return query === WIDE_QUERY ? wideMatches : false
      },
      media: query,
      onchange: null,
      addEventListener: (_: string, fn: () => void) => listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
      addListener() {},
      removeListener() {},
      dispatchEvent: () => false,
    }) as unknown as MediaQueryList) as typeof window.matchMedia
}
function setWide(wide: boolean) {
  act(() => {
    wideMatches = wide
    for (const fn of [...listeners]) fn()
  })
}

beforeEach(() => installMatchMedia(false))
afterEach(() => {
  window.matchMedia = originalMatchMedia
  listeners.clear()
  setLocale({ $locale: 'ja' })
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function Shell(props: Partial<AppShellProps>) {
  return (
    <AppShell
      header={<strong>管理画面</strong>}
      sidebar={
        <SidebarNav>
          <NavItem href="#dash" current icon={<Icon icon={home} />}>
            ダッシュボード
          </NavItem>
          <NavItem href="#orders">注文</NavItem>
          <NavGroup label="設定" icon={<Icon icon={home} />}>
            <NavItem href="#profile">プロフィール</NavItem>
          </NavGroup>
        </SidebarNav>
      }
      {...props}
    >
      <h1>ダッシュボード</h1>
      <button type="button">本文のボタン</button>
    </AppShell>
  )
}

const part = (name: string) => document.querySelector<HTMLElement>(`[data-part="${name}"]`)
const drawer = () => document.querySelector<HTMLDialogElement>('dialog')!

describe('structure and landmarks', () => {
  it('has a banner header, main and a skip link; slots render their content', () => {
    render(<Shell banner={<p>お知らせ</p>} />)
    const root = document.querySelector('[data-jimble="app-shell"]')!
    expect(root.className).toContain('jimble')
    expect(screen.getByRole('banner')).toHaveTextContent('管理画面')
    expect(screen.getByRole('main')).toHaveTextContent('本文のボタン')
    expect(part('banner')).toHaveTextContent('お知らせ')
    expect(screen.getByRole('button', { name: '本文へ移動' })).toHaveAttribute('data-part', 'skip-link')
  })

  it('uses the header height variable with the original default', () => {
    render(<Shell />)
    expect(part('base')!.className).toContain('--_hh:var(--jimble-app-shell-header-height,3.5rem)')
    expect(part('header')!.className).toContain('jb:z-(--jimble-z-sticky,10)')
  })

  it('moves focus to main with the skip link', async () => {
    render(<Shell />)
    await userEvent.click(screen.getByRole('button', { name: '本文へ移動' }))
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('follows the locale (menu button and skip link)', () => {
    setLocale(en)
    render(<Shell />)
    expect(screen.getByRole('button', { name: 'Open menu' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Skip to content' })).toBeInTheDocument()
  })

  it('forwards ref, className and classNames', () => {
    const ref = createRef<HTMLDivElement>()
    render(<Shell ref={ref} className="my-shell" classNames={{ header: 'my-header', main: 'my-main' }} />)
    expect(ref.current).toHaveAttribute('data-jimble', 'app-shell')
    expect(ref.current).toHaveClass('my-shell')
    expect(part('header')).toHaveClass('my-header')
    expect(part('main')).toHaveClass('my-main')
  })
})

describe('narrow screen: sidebar drawer', () => {
  it('shows the menu button and keeps the drawer closed', () => {
    render(<Shell />)
    const button = screen.getByRole('button', { name: 'メニューを開く' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(drawer().open).toBe(false)
    expect(part('sidebar')!.className).toContain('jb:hidden')
    expect(screen.queryByRole('button', { name: 'サイドバーの幅を切り替え' })).toBeNull()
  })

  it('opens a modal drawer with the sidebar content and locks scroll', async () => {
    const onChange = vi.fn()
    render(<Shell onSidebarOpenChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'メニューを開く' }))
    expect(drawer().open).toBe(true)
    expect(drawer()).toHaveAttribute('aria-label', 'メニューを閉じる')
    expect(drawer()).toHaveAttribute('data-placement', 'start')
    expect(onChange).toHaveBeenLastCalledWith(true)
    expect(drawer().querySelector('nav')).not.toBeNull()
    expect(screen.getByRole('button', { name: 'メニューを開く' })).toHaveAttribute('aria-expanded', 'true')
    expect(document.documentElement.style.overflow).toBe('hidden')
  })

  it('closes with Escape and returns focus to the menu button', async () => {
    render(<Shell />)
    const button = screen.getByRole('button', { name: 'メニューを開く' })
    button.focus()
    await userEvent.click(button)
    fireEvent(drawer(), new Event('cancel', { cancelable: true }))
    expect(drawer().open).toBe(false)
    await act(async () => {})
    expect(button).toHaveFocus()
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('closes with the close button, a backdrop click and a link click', async () => {
    const onChange = vi.fn()
    render(<Shell onSidebarOpenChange={onChange} />)
    const button = screen.getByRole('button', { name: 'メニューを開く' })

    await userEvent.click(button)
    await userEvent.click(drawer().querySelector<HTMLElement>('[data-part="close-button"]')!)
    expect(drawer().open).toBe(false)
    expect(onChange).toHaveBeenLastCalledWith(false)

    await userEvent.click(button)
    fireEvent.pointerDown(drawer())
    fireEvent.click(drawer())
    expect(drawer().open).toBe(false)

    await userEvent.click(button)
    const link = drawer().querySelector<HTMLAnchorElement>('a[href="#orders"]')!
    await userEvent.click(link)
    expect(drawer().open).toBe(false)
  })

  it('supports a controlled sidebarOpen', async () => {
    function Controlled() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <span data-testid="state">{String(open)}</span>
          <Shell sidebarOpen={open} onSidebarOpenChange={setOpen} />
        </>
      )
    }
    render(<Controlled />)
    await userEvent.click(screen.getByRole('button', { name: 'メニューを開く' }))
    expect(screen.getByTestId('state')).toHaveTextContent('true')
    expect(drawer().open).toBe(true)
    await userEvent.click(drawer().querySelector<HTMLElement>('[data-part="close-button"]')!)
    expect(screen.getByTestId('state')).toHaveTextContent('false')
    expect(drawer().open).toBe(false)
  })

  it('never shows the sidebar as compact in the drawer, even when collapsed', async () => {
    render(<Shell sidebarCollapsible defaultSidebarCollapsed />)
    await userEvent.click(screen.getByRole('button', { name: 'メニューを開く' }))
    expect(drawer().querySelector('nav')).not.toHaveAttribute('data-compact')
  })

  it('closes the drawer when the screen becomes wide', async () => {
    const onChange = vi.fn()
    render(<Shell onSidebarOpenChange={onChange} />)
    await userEvent.click(screen.getByRole('button', { name: 'メニューを開く' }))
    setWide(true)
    expect(drawer().open).toBe(false)
    expect(onChange).toHaveBeenLastCalledWith(false)
    expect(part('sidebar-panel')!.querySelector('nav')).not.toBeNull()
  })
})

describe('wide screen and collapsible sidebar', () => {
  beforeEach(() => installMatchMedia(true))

  it('renders the sidebar in the column without a menu button', () => {
    render(<Shell />)
    expect(screen.queryByRole('button', { name: 'メニューを開く' })).toBeNull()
    expect(part('sidebar-panel')!.querySelector('nav')).not.toBeNull()
    expect(screen.getByRole('navigation', { name: 'メインメニュー' })).toBeInTheDocument()
  })

  it('shows the toggle button only with sidebarCollapsible and only on wide screens', () => {
    const { unmount } = render(<Shell />)
    expect(screen.queryByRole('button', { name: 'サイドバーの幅を切り替え' })).toBeNull()
    unmount()
    render(<Shell sidebarCollapsible />)
    expect(screen.getByRole('button', { name: 'サイドバーの幅を切り替え' })).toBeInTheDocument()
    setWide(false)
    expect(screen.queryByRole('button', { name: 'サイドバーの幅を切り替え' })).toBeNull()
    expect(screen.getByRole('button', { name: 'メニューを開く' })).toBeInTheDocument()
  })

  it('toggles collapsed; aria-expanded, onSidebarToggle and nav compact follow', async () => {
    const onToggle = vi.fn()
    render(<Shell sidebarCollapsible onSidebarToggle={onToggle} />)
    const toggle = screen.getByRole('button', { name: 'サイドバーの幅を切り替え' })
    const nav = () => screen.getByRole('navigation')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle).toHaveAttribute('aria-controls', part('sidebar')!.id)
    expect(nav()).not.toHaveAttribute('data-compact')
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(nav()).toHaveAttribute('data-compact')
    expect(part('base')).toHaveAttribute('data-sidebar-collapsed')
    expect(part('base')!.className).toContain('--jimble-app-shell-sidebar-collapsed-width,4rem')
    expect(onToggle).toHaveBeenLastCalledWith(true)
    await userEvent.click(toggle)
    expect(nav()).not.toHaveAttribute('data-compact')
    expect(onToggle).toHaveBeenLastCalledWith(false)
    expect(onToggle).toHaveBeenCalledTimes(2)
  })

  it('applies the initial collapsed state without calling onSidebarToggle', () => {
    const onToggle = vi.fn()
    render(<Shell sidebarCollapsible defaultSidebarCollapsed onSidebarToggle={onToggle} />)
    expect(screen.getByRole('navigation')).toHaveAttribute('data-compact')
    expect(onToggle).not.toHaveBeenCalled()
  })

  it('supports a controlled sidebarCollapsed', async () => {
    const onToggle = vi.fn()
    render(<Shell sidebarCollapsible sidebarCollapsed onSidebarToggle={onToggle} />)
    await userEvent.click(screen.getByRole('button', { name: 'サイドバーの幅を切り替え' }))
    expect(onToggle).toHaveBeenCalledWith(false)
    expect(screen.getByRole('navigation')).toHaveAttribute('data-compact')
  })

  it('peeks after a short delay on hover (nav no longer compact) and returns on leave', () => {
    vi.useFakeTimers()
    render(<Shell sidebarCollapsible defaultSidebarCollapsed />)
    const sidebar = part('sidebar')!
    expect(sidebar.className).not.toContain('jb:z-(--jimble-z-drawer,20)')
    fireEvent.pointerEnter(sidebar, { pointerType: 'mouse' })
    expect(screen.getByRole('navigation')).toHaveAttribute('data-compact')
    act(() => vi.advanceTimersByTime(PEEK_OPEN_DELAY))
    expect(screen.getByRole('navigation')).not.toHaveAttribute('data-compact')
    expect(part('base')).toHaveAttribute('data-peek')
    expect(sidebar.className).toContain('jb:z-(--jimble-z-drawer,20)')
    expect(part('sidebar-panel')!.className).toContain('jb:w-(--jimble-app-shell-sidebar-width,16rem)')
    fireEvent.pointerLeave(sidebar)
    act(() => vi.advanceTimersByTime(PEEK_CLOSE_DELAY))
    expect(screen.getByRole('navigation')).toHaveAttribute('data-compact')
  })

  it('does not peek when the pointer just passes by, nor on touch hover', () => {
    vi.useFakeTimers()
    render(<Shell sidebarCollapsible defaultSidebarCollapsed />)
    const sidebar = part('sidebar')!
    fireEvent.pointerEnter(sidebar, { pointerType: 'mouse' })
    act(() => vi.advanceTimersByTime(PEEK_OPEN_DELAY / 2))
    fireEvent.pointerLeave(sidebar)
    act(() => vi.advanceTimersByTime(PEEK_OPEN_DELAY * 2))
    expect(part('base')).not.toHaveAttribute('data-peek')
    fireEvent.pointerEnter(sidebar, { pointerType: 'touch' })
    act(() => vi.advanceTimersByTime(PEEK_OPEN_DELAY * 2))
    expect(part('base')).not.toHaveAttribute('data-peek')
  })

  it('ends peeking when expanded again', () => {
    vi.useFakeTimers()
    render(<Shell sidebarCollapsible defaultSidebarCollapsed />)
    fireEvent.pointerEnter(part('sidebar')!, { pointerType: 'mouse' })
    act(() => vi.advanceTimersByTime(PEEK_OPEN_DELAY))
    expect(part('base')).toHaveAttribute('data-peek')
    fireEvent.click(screen.getByRole('button', { name: 'サイドバーの幅を切り替え' }))
    expect(part('base')).not.toHaveAttribute('data-peek')
  })

  it('has no axe violations (expanded and collapsed)', async () => {
    const { container, rerender } = render(<Shell sidebarCollapsible />)
    expect(await axe(container)).toHaveNoViolations()
    rerender(<Shell sidebarCollapsible sidebarCollapsed />)
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('focus is not hidden under the sticky header (WCAG 2.4.11)', () => {
  function rect(top: number, height: number) {
    return { top, bottom: top + height, height, left: 0, right: 0, width: 0, x: 0, y: top, toJSON() {} } as DOMRect
  }

  it('scrolls when a focused element sits under the header', () => {
    const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
    render(<Shell />)
    vi.spyOn(part('header')!, 'getBoundingClientRect').mockReturnValue(rect(0, 56))
    const target = screen.getByRole('button', { name: '本文のボタン' })
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue(rect(20, 30))
    target.focus()
    expect(scrollBy).toHaveBeenCalledWith({ top: 20 - 56 - 8 })
  })

  it('does not scroll for elements in the header or taller than the viewport', () => {
    const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
    render(<Shell />)
    vi.spyOn(part('header')!, 'getBoundingClientRect').mockReturnValue(rect(0, 56))
    const menu = screen.getByRole('button', { name: 'メニューを開く' })
    vi.spyOn(menu, 'getBoundingClientRect').mockReturnValue(rect(10, 30))
    menu.focus()
    const main = screen.getByRole('main')
    vi.spyOn(main, 'getBoundingClientRect').mockReturnValue(rect(-500, 5000))
    main.focus()
    expect(scrollBy).not.toHaveBeenCalled()
  })
})

describe('accessibility (axe)', () => {
  it('has no violations closed and with the drawer open', async () => {
    const { container } = render(<Shell />)
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: 'メニューを開く' }))
    // ModalDialog は見出しが無くても空の h2 を描く（ブラウザでは jb:hidden の中で読み上げられないが、
    // jsdom は Tailwind の CSS を当てないので axe が検出する）。その規則だけ外す
    expect(await axe(container)).toHaveNoViolations()
  })
})
