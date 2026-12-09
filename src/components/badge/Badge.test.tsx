import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Badge, type BadgeVariant } from './Badge'

const VARIANTS: BadgeVariant[] = ['neutral', 'primary', 'success', 'warning', 'danger', 'info']

describe('Badge', () => {
  it('renders the label in a span root with jimble markers', () => {
    render(<Badge>完了</Badge>)
    const root = screen.getByText('完了').parentElement!
    expect(root).toHaveAttribute('data-jimble', 'badge')
    expect(root).toHaveAttribute('data-part', 'base')
    expect(root.className).toContain('jimble')
    expect(root.querySelector('[data-part="label"]')).toHaveTextContent('完了')
  })

  it('uses different color variables per variant', () => {
    const { container } = render(
      <>
        <Badge variant="success">a</Badge>
        <Badge variant="danger">b</Badge>
      </>,
    )
    const [a, b] = [...container.querySelectorAll('[data-jimble="badge"]')] as [Element, Element]
    expect(a.className).toContain('surface-success')
    expect(b.className).toContain('surface-danger')
    expect(a.className).not.toBe(b.className)
  })

  it('falls back to neutral for an unknown variant', () => {
    render(<Badge variant={'x' as BadgeVariant}>a</Badge>)
    const root = screen.getByText('a').parentElement!
    expect(root).toHaveAttribute('data-variant', 'neutral')
    expect(root.className).toContain('surface-sunken')
  })

  it('applies smaller padding for size sm', () => {
    render(<Badge size="sm">a</Badge>)
    expect(screen.getByText('a').parentElement!.className).toContain('jb:text-xs')
  })

  it('reads public CSS variables for colors', () => {
    render(<Badge>a</Badge>)
    const cls = screen.getByText('a').parentElement!.className
    expect(cls).toContain('--jimble-badge-bg')
    expect(cls).toContain('--jimble-badge-text')
    expect(cls).toContain('--jimble-badge-border')
    expect(cls).toContain('--jimble-badge-radius')
  })

  it('renders a decorative dot only when dot is set', () => {
    const { container, rerender } = render(<Badge>a</Badge>)
    expect(container.querySelector('[data-part="dot"]')).toBeNull()
    rerender(<Badge dot>a</Badge>)
    const dot = container.querySelector('[data-part="dot"]')!
    expect(dot).toHaveAttribute('aria-hidden', 'true')
    expect(dot.className).toContain('--jimble-badge-dot-color')
  })

  it('renders prefix only when given', () => {
    const { container, rerender } = render(<Badge>停止中</Badge>)
    expect(container.querySelector('[data-part="prefix"]')).toBeNull()
    rerender(<Badge prefix={<span aria-hidden="true">●</span>}>停止中</Badge>)
    expect(container.querySelector('[data-part="prefix"]')).toHaveTextContent('●')
  })

  it('applies classNames to parts and className to the root', () => {
    const { container } = render(
      <Badge dot prefix="P" className="root" classNames={{ base: 'b', label: 'l', dot: 'd', prefix: 'p' }}>
        a
      </Badge>,
    )
    const root = container.querySelector('[data-jimble="badge"]')!
    expect(root).toHaveClass('root', 'b')
    expect(root.querySelector('[data-part="label"]')).toHaveClass('l')
    expect(root.querySelector('[data-part="dot"]')).toHaveClass('d')
    expect(root.querySelector('[data-part="prefix"]')).toHaveClass('p')
  })

  it('forwards ref and extra props to the root span', () => {
    const ref = createRef<HTMLSpanElement>()
    render(
      <Badge ref={ref} title="状態">
        a
      </Badge>,
    )
    expect(ref.current).toBeInstanceOf(HTMLSpanElement)
    expect(ref.current).toHaveAttribute('title', '状態')
  })

  it('has no axe violations for every variant', async () => {
    const { container } = render(
      <div>
        {VARIANTS.map((v) => (
          <Badge key={v} variant={v} dot>
            ステータス
          </Badge>
        ))}
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
