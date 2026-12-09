import { act, render, screen, within } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { setLocale } from '../../i18n'
import en from '../../locales/en'
import { Breadcrumb, BreadcrumbItem } from './Breadcrumb'

afterEach(() => {
  act(() => setLocale({ $locale: 'ja' }))
})

function Crumbs(props: { label?: string }) {
  return (
    <Breadcrumb {...props}>
      <BreadcrumbItem href="/">ホーム</BreadcrumbItem>
      <BreadcrumbItem href="/orders">注文</BreadcrumbItem>
      <BreadcrumbItem>注文 #1024</BreadcrumbItem>
    </Breadcrumb>
  )
}

describe('Breadcrumb', () => {
  it('renders a nav landmark named from the dictionary and follows locale changes', () => {
    render(<Crumbs />)
    const nav = screen.getByRole('navigation', { name: 'パンくずリスト' })
    expect(nav).toHaveAttribute('data-jimble', 'breadcrumb')
    expect(nav.className).toContain('jimble')
    act(() => setLocale(en))
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()
  })

  it('overrides the nav name with label', () => {
    render(<Crumbs label="場所" />)
    expect(screen.getByRole('navigation', { name: '場所' })).toBeInTheDocument()
  })

  it('renders an ordered list of list items', () => {
    render(<Crumbs />)
    const list = screen.getByRole('list')
    expect(list.tagName).toBe('OL')
    expect(within(list).getAllByRole('listitem')).toHaveLength(3)
  })

  it('renders items with href as links and the last item without href as the current page', () => {
    render(<Crumbs />)
    expect(screen.getByRole('link', { name: 'ホーム' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: '注文' })).toHaveAttribute('href', '/orders')
    expect(screen.queryByRole('link', { name: '注文 #1024' })).toBeNull()
    expect(screen.getByText('注文 #1024')).toHaveAttribute('aria-current', 'page')
  })

  it('makes an item current with current even when it has href', () => {
    render(
      <Breadcrumb>
        <BreadcrumbItem href="/a" current>
          A
        </BreadcrumbItem>
        <BreadcrumbItem href="/b">B</BreadcrumbItem>
      </Breadcrumb>,
    )
    expect(screen.queryByRole('link', { name: 'A' })).toBeNull()
    expect(screen.getByText('A')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'B' })).toBeInTheDocument()
  })

  it('does not mark a middle item without href as current', () => {
    render(
      <Breadcrumb>
        <BreadcrumbItem>カテゴリ</BreadcrumbItem>
        <BreadcrumbItem>最後</BreadcrumbItem>
      </Breadcrumb>,
    )
    expect(screen.getByText('カテゴリ')).not.toHaveAttribute('aria-current')
    expect(screen.getByText('最後')).toHaveAttribute('aria-current', 'page')
  })

  it('marks separators as decorative and hides the first one', () => {
    const { container } = render(<Crumbs />)
    const separators = container.querySelectorAll('[data-part="separator"]')
    expect(separators).toHaveLength(3)
    for (const s of separators) expect(s).toHaveAttribute('aria-hidden', 'true')
    expect(separators[0]!.className).toContain('jb:group-first/crumb:hidden')
  })

  it('uses renderLink from the item or the parent for custom link components', () => {
    render(
      <Breadcrumb renderLink={(p) => <a {...p} data-router="parent" />}>
        <BreadcrumbItem href="/">ホーム</BreadcrumbItem>
        <BreadcrumbItem href="/x" renderLink={(p) => <a {...p} data-router="item" />}>
          X
        </BreadcrumbItem>
        <BreadcrumbItem>今</BreadcrumbItem>
      </Breadcrumb>,
    )
    expect(screen.getByRole('link', { name: 'ホーム' })).toHaveAttribute('data-router', 'parent')
    const x = screen.getByRole('link', { name: 'X' })
    expect(x).toHaveAttribute('data-router', 'item')
    expect(x).toHaveAttribute('href', '/x')
    expect(x).toHaveAttribute('data-part', 'link')
  })

  it('applies classNames to parts and className to the root', () => {
    const { container } = render(
      <Breadcrumb className="root" classNames={{ list: 'my-list' }}>
        <BreadcrumbItem href="/" classNames={{ link: 'my-link', separator: 'my-sep' }}>
          ホーム
        </BreadcrumbItem>
        <BreadcrumbItem classNames={{ current: 'my-current' }}>今</BreadcrumbItem>
      </Breadcrumb>,
    )
    expect(screen.getByRole('navigation')).toHaveClass('root')
    expect(screen.getByRole('list')).toHaveClass('my-list')
    expect(screen.getByRole('link')).toHaveClass('my-link')
    expect(container.querySelector('[data-part="separator"]')).toHaveClass('my-sep')
    expect(screen.getByText('今')).toHaveClass('my-current')
  })

  it('forwards refs to nav and li', () => {
    const navRef = createRef<HTMLElement>()
    const itemRef = createRef<HTMLLIElement>()
    render(
      <Breadcrumb ref={navRef}>
        <BreadcrumbItem ref={itemRef}>今</BreadcrumbItem>
      </Breadcrumb>,
    )
    expect(navRef.current?.tagName).toBe('NAV')
    expect(itemRef.current?.tagName).toBe('LI')
  })

  it('has no axe violations', async () => {
    const { container } = render(<Crumbs />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
