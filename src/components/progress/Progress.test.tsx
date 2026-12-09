import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Progress, progressMax, progressNow, progressPercent } from './Progress'

const part = (root: Element, name: string) => root.querySelector<HTMLElement>(`[data-part="${name}"]`)

describe('progress helpers', () => {
  it('normalizes max to a positive number', () => {
    expect(progressMax(undefined)).toBe(100)
    expect(progressMax(0)).toBe(100)
    expect(progressMax(-3)).toBe(100)
    expect(progressMax(Number.POSITIVE_INFINITY)).toBe(100)
    expect(progressMax(12)).toBe(12)
  })

  it('clamps the value into 0..max and treats missing values as indeterminate', () => {
    expect(progressNow(50, 12)).toBe(12)
    expect(progressNow(-5, 100)).toBe(0)
    expect(progressNow(undefined, 100)).toBeUndefined()
    expect(progressNow(null, 100)).toBeUndefined()
    expect(progressNow(Number.NaN, 100)).toBeUndefined()
  })

  it('computes a rounded percentage', () => {
    expect(progressPercent(25)).toBe(25)
    expect(progressPercent(3, 12)).toBe(25)
    expect(progressPercent(1, 3)).toBe(33)
    expect(progressPercent(500, 12)).toBe(100)
    expect(progressPercent(undefined)).toBeUndefined()
  })
})

describe('Progress', () => {
  it('fills by the ratio and exposes progressbar values', () => {
    render(<Progress label="取り込み" value={25} />)
    const bar = screen.getByRole('progressbar', { name: '取り込み' })
    expect(bar).toHaveAttribute('data-jimble', 'progress')
    expect(bar).toHaveClass('jimble')
    expect(bar).toHaveAttribute('aria-valuenow', '25')
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '100')
    expect(part(bar, 'fill')).toHaveStyle({ width: '25%' })
    expect(bar).not.toHaveAttribute('data-indeterminate')
  })

  it('uses max for the ratio and clamps the value', () => {
    const { rerender } = render(<Progress label="件数" value={3} max={12} />)
    const bar = screen.getByRole('progressbar')
    expect(bar).toHaveAttribute('aria-valuemax', '12')
    expect(part(bar, 'fill')).toHaveStyle({ width: '25%' })
    rerender(<Progress label="件数" value={50} max={12} />)
    expect(bar).toHaveAttribute('aria-valuenow', '12')
    expect(part(bar, 'fill')).toHaveStyle({ width: '100%' })
    rerender(<Progress label="件数" value={-5} max={12} />)
    expect(part(bar, 'fill')).toHaveStyle({ width: '0%' })
  })

  it('is indeterminate without value (no aria-valuenow, data-indeterminate)', () => {
    const { rerender } = render(<Progress label="準備中" />)
    const bar = screen.getByRole('progressbar')
    expect(bar).not.toHaveAttribute('aria-valuenow')
    expect(bar).toHaveAttribute('data-indeterminate')
    expect(part(bar, 'fill')!.style.width).toBe('')
    rerender(<Progress label="準備中" value={10} />)
    expect(bar).not.toHaveAttribute('data-indeterminate')
  })

  it('shows the label and, with showValue, the percentage (both hidden from AT)', () => {
    render(<Progress label="完了の度合い" value={45} showValue />)
    const bar = screen.getByRole('progressbar')
    expect(part(bar, 'label')).toHaveTextContent('完了の度合い')
    expect(part(bar, 'label')).toHaveAttribute('aria-hidden', 'true')
    expect(part(bar, 'value')).toHaveTextContent('45%')
    expect(part(bar, 'value')).toHaveAttribute('aria-hidden', 'true')
  })

  it('omits the header without label and value, and the value when indeterminate', () => {
    const { rerender } = render(<Progress aria-label="アップロード" value={10} />)
    const bar = screen.getByRole('progressbar', { name: 'アップロード' })
    expect(part(bar, 'header')).toBeNull()
    rerender(<Progress label="準備中" showValue />)
    expect(part(bar, 'value')).toBeNull()
  })

  it('lets aria-label override the label as the accessible name', () => {
    render(<Progress label="表示名" aria-label="読み上げ名" value={1} />)
    expect(screen.getByRole('progressbar', { name: '読み上げ名' })).toBeInTheDocument()
  })

  it('maps variant and size to classes with public CSS variables', () => {
    const { container } = render(
      <>
        <Progress label="a" value={50} />
        <Progress label="b" value={50} variant="danger" size="sm" />
      </>,
    )
    const [a, b] = [...container.querySelectorAll('[data-jimble="progress"]')]
    expect(part(a!, 'fill')!.className).toContain('--jimble-progress-fill,var(--_t-color-fg-accent)')
    expect(part(b!, 'fill')!.className).toContain('--jimble-progress-fill,var(--_t-color-fg-danger)')
    expect(part(a!, 'track')!.className).toContain('jb:h-2')
    expect(part(b!, 'track')!.className).toContain('jb:h-1')
    expect(part(a!, 'track')!.className).toContain('--jimble-progress-track')
  })

  it('applies classNames to parts and className to the root, and forwards ref', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <Progress
        ref={ref}
        label="a"
        value={1}
        showValue
        className="root"
        classNames={{ base: 'b', header: 'h', label: 'l', value: 'v', track: 't', fill: 'f' }}
      />,
    )
    const root = ref.current!
    expect(root).toHaveClass('root', 'b')
    for (const [name, cls] of [
      ['header', 'h'],
      ['label', 'l'],
      ['value', 'v'],
      ['track', 't'],
      ['fill', 'f'],
    ] as const) {
      expect(part(root, name)).toHaveClass(cls)
    }
  })

  it('has no axe violations (determinate, indeterminate, aria-label)', async () => {
    const { container } = render(
      <div>
        <Progress label="取り込み" value={60} showValue />
        <Progress label="準備中" />
        <Progress aria-label="アップロード" value={10} />
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
