import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { setLocale } from '../../i18n'
import { home } from '../../icons/generated'
import en from '../../locales/en'
import { Icon } from '../icon/Icon'
import { NavGroup, NavItem, SidebarNav } from '.'

afterEach(() => setLocale({ $locale: 'ja' }))

function Basic(props: { compact?: boolean; groupIcon?: boolean }) {
  return (
    <SidebarNav compact={props.compact}>
      <NavItem href="#dash" current icon={<Icon icon={home} />}>
        ダッシュボード
      </NavItem>
      <NavItem href="#orders">注文</NavItem>
      <NavGroup label="設定" icon={props.groupIcon ? <Icon icon={home} /> : undefined}>
        <NavItem href="#profile">プロフィール</NavItem>
        <NavItem href="#team">チーム</NavItem>
      </NavGroup>
    </SidebarNav>
  )
}

describe('SidebarNav', () => {
  it('renders a nav landmark named by the dictionary, overridable with label', () => {
    const { rerender } = render(<Basic />)
    const nav = screen.getByRole('navigation', { name: 'メインメニュー' })
    expect(nav).toHaveAttribute('data-jimble', 'sidebar-nav')
    expect(nav.className).toContain('jimble')
    rerender(<SidebarNav label="設定メニュー" />)
    expect(screen.getByRole('navigation', { name: '設定メニュー' })).toBeInTheDocument()
  })

  it('follows the locale', () => {
    setLocale(en)
    render(<Basic />)
    expect(screen.getByRole('navigation', { name: 'Main menu' })).toBeInTheDocument()
  })

  it('renders items as links in a list; only the current page has aria-current', () => {
    render(<Basic />)
    const list = screen.getAllByRole('list')[0]!
    expect(within(list).getAllByRole('listitem').length).toBeGreaterThanOrEqual(3)
    const dash = screen.getByRole('link', { name: 'ダッシュボード' })
    expect(dash).toHaveAttribute('href', '#dash')
    expect(dash).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: '注文' })).not.toHaveAttribute('aria-current')
    expect(dash.className).toContain('--jimble-sidebar-nav-current-bg')
  })

  it('does not render the icon slot when no icon is given', () => {
    render(<Basic />)
    const orders = screen.getByRole('link', { name: '注文' })
    expect(orders.querySelector('[data-part="icon"]')).toBeNull()
    expect(screen.getByRole('link', { name: 'ダッシュボード' }).querySelector('[data-part="icon"]')).not.toBeNull()
  })

  it('renders a button item when href is omitted, and calls onClick', async () => {
    const onClick = vi.fn()
    render(
      <SidebarNav>
        <NavItem onClick={onClick}>ログアウト</NavItem>
      </SidebarNav>,
    )
    const button = screen.getByRole('button', { name: 'ログアウト' })
    expect(button).toHaveAttribute('type', 'button')
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('adds rel="noopener" for target="_blank"', () => {
    render(
      <SidebarNav>
        <NavItem href="https://example.com" target="_blank">
          外部
        </NavItem>
      </SidebarNav>,
    )
    expect(screen.getByRole('link', { name: '外部' })).toHaveAttribute('rel', 'noopener')
  })

  it('renders a badge after the label', () => {
    render(
      <SidebarNav>
        <NavItem href="#inbox" badge={<span>3</span>}>
          受信箱
        </NavItem>
      </SidebarNav>,
    )
    const link = screen.getByRole('link', { name: /受信箱\s?3/ })
    expect(link.querySelector('[data-part="badge"]')).toHaveTextContent('3')
  })

  it('lets a router link render the item through render', async () => {
    const navigate = vi.fn()
    function RouterLink(props: { to: string } & Record<string, unknown>) {
      const { to, children, ...rest } = props
      return (
        <a
          {...rest}
          href={to}
          onClick={(e) => {
            e.preventDefault()
            navigate(to)
          }}
        >
          {children as React.ReactNode}
        </a>
      )
    }
    render(
      <SidebarNav>
        <NavItem current render={(p) => <RouterLink {...p} to="/orders" />}>
          注文
        </NavItem>
      </SidebarNav>,
    )
    const link = screen.getByRole('link', { name: '注文' })
    expect(link).toHaveAttribute('href', '/orders')
    expect(link).toHaveAttribute('aria-current', 'page')
    expect(link).toHaveAttribute('data-part', 'link')
    await userEvent.click(link)
    expect(navigate).toHaveBeenCalledWith('/orders')
  })

  it('forwards ref and className to the link and classNames to parts', () => {
    const ref = createRef<HTMLElement>()
    render(
      <SidebarNav className="my-nav" classNames={{ list: 'my-list' }}>
        <NavItem href="#a" ref={ref} className="my-link" classNames={{ item: 'my-item', label: 'my-label' }}>
          A
        </NavItem>
      </SidebarNav>,
    )
    expect(ref.current).toBeInstanceOf(HTMLAnchorElement)
    expect(ref.current).toHaveClass('my-link')
    expect(screen.getByRole('navigation')).toHaveClass('my-nav')
    expect(document.querySelector('[data-part="list"]')).toHaveClass('my-list')
    expect(ref.current!.closest('li')).toHaveClass('my-item')
    expect(ref.current!.querySelector('[data-part="label"]')).toHaveClass('my-label')
  })

  it('moves focus between items with Tab (no arrow-key handling)', async () => {
    render(<Basic />)
    await userEvent.tab()
    expect(screen.getByRole('link', { name: 'ダッシュボード' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('link', { name: '注文' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: '設定' })).toHaveFocus()
  })

  it('has no axe violations (with the group open)', async () => {
    const { container } = render(<Basic />)
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: '設定' }))
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('NavGroup', () => {
  it('toggles with the button (aria-expanded / aria-controls) and reports onOpenChange', async () => {
    const onOpenChange = vi.fn()
    render(
      <SidebarNav>
        <NavGroup label="設定" onOpenChange={onOpenChange}>
          <NavItem href="#profile">プロフィール</NavItem>
        </NavGroup>
      </SidebarNav>,
    )
    const button = screen.getByRole('button', { name: '設定' })
    const panel = document.getElementById(button.getAttribute('aria-controls')!)!
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(panel.className).toContain('jb:hidden')
    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(panel.className).not.toContain('jb:hidden')
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    await userEvent.keyboard('{Enter}')
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })

  it('starts open when it contains the current page, without calling onOpenChange', () => {
    const onOpenChange = vi.fn()
    render(
      <SidebarNav>
        <NavGroup label="設定" onOpenChange={onOpenChange}>
          <NavItem href="#profile" current>
            プロフィール
          </NavItem>
        </NavGroup>
      </SidebarNav>,
    )
    expect(screen.getByRole('button', { name: '設定' })).toHaveAttribute('aria-expanded', 'true')
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('respects defaultOpen={false} even with the current page inside', () => {
    render(
      <SidebarNav>
        <NavGroup label="設定" defaultOpen={false}>
          <NavItem href="#profile" current>
            プロフィール
          </NavItem>
        </NavGroup>
      </SidebarNav>,
    )
    expect(screen.getByRole('button', { name: '設定' })).toHaveAttribute('aria-expanded', 'false')
  })

  it('supports controlled open', async () => {
    function Controlled() {
      const [open, setOpen] = useState(true)
      return (
        <>
          <span data-testid="state">{String(open)}</span>
          <SidebarNav>
            <NavGroup label="設定" open={open} onOpenChange={setOpen}>
              <NavItem href="#profile">プロフィール</NavItem>
            </NavGroup>
          </SidebarNav>
        </>
      )
    }
    render(<Controlled />)
    const button = screen.getByRole('button', { name: '設定' })
    expect(button).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByTestId('state')).toHaveTextContent('false')
  })

  it('stays as given when controlled and onOpenChange does not update', async () => {
    const onOpenChange = vi.fn()
    render(
      <SidebarNav>
        <NavGroup label="設定" open={false} onOpenChange={onOpenChange}>
          <NavItem href="#profile">プロフィール</NavItem>
        </NavGroup>
      </SidebarNav>,
    )
    const button = screen.getByRole('button', { name: '設定' })
    await userEvent.click(button)
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })
})

describe('compact (icon-only)', () => {
  it('hides labels visually but keeps them for screen readers; reverts when turned off', () => {
    const { rerender } = render(<Basic compact />)
    const nav = screen.getByRole('navigation')
    expect(nav).toHaveAttribute('data-compact')
    const label = screen.getByRole('link', { name: '注文' }).querySelector('[data-part="label"]')!
    expect(label.className).toContain('jb:sr-only')
    rerender(<Basic />)
    expect(label.className).not.toContain('jb:sr-only')
    expect(nav).not.toHaveAttribute('data-compact')
  })

  it('shows an initial (hidden from AT) for items without an icon only', () => {
    render(<Basic compact />)
    const initial = screen.getByRole('link', { name: '注文' }).querySelector('[data-part="initial"]')!
    expect(initial).toHaveTextContent('注')
    expect(initial).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('link', { name: 'ダッシュボード' }).querySelector('[data-part="initial"]')).toBeNull()
  })

  it('collapses a group with an icon: hides children and chevron, reports collapsed, remembers open', async () => {
    const { rerender } = render(<Basic groupIcon />)
    const button = screen.getByRole('button', { name: '設定' })
    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    rerender(<Basic groupIcon compact />)
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button.querySelector('[data-part="chevron"]')!.className).toContain('jb:hidden')
    const panel = document.getElementById(button.getAttribute('aria-controls')!)!
    expect(panel.className).toContain('jb:hidden')
    rerender(<Basic groupIcon />)
    expect(button).toHaveAttribute('aria-expanded', 'true')
  })

  it('flattens a group without an icon: hides the heading and lists children under the group name', () => {
    render(<Basic compact />)
    const button = document.querySelector('[data-jimble="nav-group"] [data-part="button"]')!
    expect(button.className).toContain('jb:hidden')
    const panel = screen.getByRole('list', { name: '設定' })
    expect(panel.className).not.toContain('jb:hidden')
    expect(within(panel).getByRole('link', { name: 'プロフィール' })).toBeInTheDocument()
    expect(panel.closest('li')).toHaveAttribute('data-flat')
  })

  it('applies compact to items added later', () => {
    const { rerender } = render(
      <SidebarNav compact>
        <NavItem href="#a">A</NavItem>
      </SidebarNav>,
    )
    rerender(
      <SidebarNav compact>
        <NavItem href="#a">A</NavItem>
        <NavItem href="#b">Bravo</NavItem>
      </SidebarNav>,
    )
    expect(screen.getByRole('link', { name: 'Bravo' }).querySelector('[data-part="initial"]')).toHaveTextContent('B')
  })

  it('has no axe violations in compact mode', async () => {
    const { container } = render(<Basic compact />)
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('theme (CSS variables)', () => {
  it('reads the public --jimble-sidebar-nav-* variables with token fallbacks', () => {
    render(<Basic />)
    const dash = screen.getByRole('link', { name: 'ダッシュボード' })
    const orders = screen.getByRole('link', { name: '注文' })
    expect(dash.className).toContain('var(--jimble-sidebar-nav-current-text,var(--_t-color-fg-accent))')
    expect(orders.className).toContain('var(--jimble-sidebar-nav-text,var(--_t-color-fg))')
    expect(orders.className).toContain('var(--jimble-sidebar-nav-hover-bg,var(--_t-color-surface-sunken))')
    expect((dash.querySelector('[data-part="icon"]') as HTMLElement).style.getPropertyValue('--jimble-icon-size')).toBe('var(--jimble-sidebar-nav-icon-size)')
  })
})
