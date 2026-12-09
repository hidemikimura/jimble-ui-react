import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Button } from '../button/Button'
import { EmptyState, type EmptyStateLevel } from './EmptyState'

describe('EmptyState', () => {
  it('renders the heading as a level-2 heading by default', () => {
    const { container } = render(<EmptyState heading="注文はまだありません" />)
    expect(screen.getByRole('heading', { level: 2, name: '注文はまだありません' })).toBeInTheDocument()
    const root = container.firstElementChild!
    expect(root).toHaveAttribute('data-jimble', 'empty-state')
    expect(root.className).toContain('jimble')
  })

  it('changes the heading level with level and clamps invalid values', () => {
    const { rerender } = render(<EmptyState heading="なし" level={3} />)
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument()
    rerender(<EmptyState heading="なし" level={99 as EmptyStateLevel} />)
    expect(screen.getByRole('heading', { level: 6 })).toBeInTheDocument()
  })

  it('renders description, icon and actions only when given', () => {
    const { container, rerender } = render(<EmptyState heading="なし" />)
    for (const name of ['description', 'icon', 'actions'])
      expect(container.querySelector(`[data-part="${name}"]`)).toBeNull()

    rerender(
      <EmptyState
        heading="なし"
        description="最初の 1 件を作りましょう。"
        icon={<svg />}
        actions={<Button variant="primary">作る</Button>}
      />,
    )
    expect(container.querySelector('[data-part="description"]')).toHaveTextContent('最初の 1 件を作りましょう。')
    expect(container.querySelector('[data-part="icon"]')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('button', { name: '作る' })).toBeInTheDocument()
  })

  it('accepts elements for heading and description, and renders children', () => {
    render(
      <EmptyState heading={<span>該当なし</span>} description={<span>条件を変えてください</span>}>
        <p>その他</p>
      </EmptyState>,
    )
    expect(screen.getByRole('heading', { name: '該当なし' })).toBeInTheDocument()
    expect(screen.getByText('条件を変えてください')).toBeInTheDocument()
    expect(screen.getByText('その他')).toBeInTheDocument()
  })

  it('applies classNames to parts and forwards ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <EmptyState
        ref={ref}
        heading="なし"
        description="説明"
        className="mine"
        classNames={{ heading: 'h-cls', description: 'd-cls' }}
      />,
    )
    expect(ref.current).toBe(container.firstElementChild)
    expect(ref.current).toHaveClass('mine')
    expect(container.querySelector('[data-part="heading"]')).toHaveClass('h-cls')
    expect(container.querySelector('[data-part="description"]')).toHaveClass('d-cls')
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <EmptyState
        heading="注文はまだありません"
        description="最初の注文を登録しましょう。"
        icon={<svg />}
        actions={<Button variant="primary">注文を登録</Button>}
      />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('EmptyState: without heading', () => {
  it('renders no empty heading element when heading is omitted', () => {
    const { container } = render(<EmptyState description="説明だけ" />)
    expect(container.querySelector('[data-part="heading"]')).toBeNull()
    expect(screen.queryByRole('heading')).toBeNull()
  })
})
