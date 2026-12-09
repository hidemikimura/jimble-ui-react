import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Breadcrumb, BreadcrumbItem } from '../breadcrumb'
import { Button } from '../button'
import { PageHeader, type PageHeaderLevel } from './PageHeader'

const crumbs = (
  <Breadcrumb>
    <BreadcrumbItem href="/">ホーム</BreadcrumbItem>
    <BreadcrumbItem>注文</BreadcrumbItem>
  </Breadcrumb>
)

describe('PageHeader', () => {
  it('renders the heading as h1 by default', () => {
    const { container } = render(<PageHeader heading="注文一覧" />)
    const heading = screen.getByRole('heading', { level: 1, name: '注文一覧' })
    expect(heading.tagName).toBe('H1')
    const root = container.firstElementChild!
    expect(root).toHaveAttribute('data-jimble', 'page-header')
    expect(root.className).toContain('jimble')
  })

  it('changes the heading level with level and clamps out-of-range values', () => {
    const { rerender } = render(<PageHeader heading="見出し" level={2} />)
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument()
    rerender(<PageHeader heading="見出し" level={9 as PageHeaderLevel} />)
    expect(screen.getByRole('heading', { level: 6 })).toBeInTheDocument()
    rerender(<PageHeader heading="見出し" level={0 as PageHeaderLevel} />)
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
  })

  it('accepts rich content as the heading', () => {
    render(<PageHeader heading={<span>スロットの見出し</span>} />)
    expect(screen.getByRole('heading', { name: 'スロットの見出し' })).toBeInTheDocument()
  })

  it('renders description, breadcrumb and actions only when given', () => {
    const { container, rerender } = render(<PageHeader heading="注文一覧" />)
    for (const p of ['description', 'breadcrumb', 'actions'])
      expect(container.querySelector(`[data-part="${p}"]`), p).toBeNull()
    rerender(
      <PageHeader
        heading="注文一覧"
        description="今月の注文を確認します"
        breadcrumb={crumbs}
        actions={<Button variant="primary">新規作成</Button>}
      />,
    )
    expect(container.querySelector('[data-part="description"]')).toHaveTextContent('今月の注文を確認します')
    expect(screen.getByRole('navigation', { name: 'パンくずリスト' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '新規作成' })).toBeInTheDocument()
  })

  it('renders children below the heading row', () => {
    render(
      <PageHeader heading="注文一覧">
        <p>タブなど</p>
      </PageHeader>,
    )
    expect(screen.getByText('タブなど')).toBeInTheDocument()
  })

  it('applies classNames to parts and forwards ref', () => {
    const ref = createRef<HTMLDivElement>()
    const onClick = vi.fn()
    const { container } = render(
      <PageHeader
        ref={ref}
        heading="見出し"
        description="説明"
        actions={<Button onClick={onClick}>操作</Button>}
        className="root"
        classNames={{ heading: 'my-heading', description: 'my-desc', actions: 'my-actions' }}
      />,
    )
    expect(ref.current).toBe(container.firstElementChild)
    expect(ref.current).toHaveClass('root')
    expect(screen.getByRole('heading')).toHaveClass('my-heading')
    expect(container.querySelector('[data-part="description"]')).toHaveClass('my-desc')
    expect(container.querySelector('[data-part="actions"]')).toHaveClass('my-actions')
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <PageHeader heading="注文一覧" description="説明" breadcrumb={crumbs} actions={<Button>操作</Button>} />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
