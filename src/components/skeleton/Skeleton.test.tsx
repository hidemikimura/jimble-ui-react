import { render } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Skeleton, skeletonLines, type SkeletonVariant } from './Skeleton'

const shapes = (root: Element) => [...root.querySelectorAll<HTMLElement>('[data-part="shape"]')]

describe('skeletonLines', () => {
  it('clamps to 1..20 and falls back to 1 for non-integers', () => {
    expect(skeletonLines(undefined)).toBe(1)
    expect(skeletonLines(0)).toBe(1)
    expect(skeletonLines(3)).toBe(3)
    expect(skeletonLines(500)).toBe(20)
    expect(skeletonLines(2.5)).toBe(1)
  })
})

describe('Skeleton', () => {
  it('renders one full-width text line by default, hidden from assistive tech', () => {
    const { container } = render(<Skeleton />)
    const root = container.firstElementChild!
    expect(root).toHaveAttribute('data-jimble', 'skeleton')
    expect(root).toHaveAttribute('aria-hidden', 'true')
    expect(root).toHaveClass('jimble')
    expect(root.className).toContain('--jimble-skeleton-width,100%')
    const [line] = shapes(root)
    expect(shapes(root)).toHaveLength(1)
    expect(line!.className).toContain('jb:w-full')
    expect(line!.className).toContain('jb:bg-surface-sunken')
  })

  it('renders the given number of lines with a shorter last line', () => {
    const { container } = render(<Skeleton lines={3} />)
    const lines = shapes(container.firstElementChild!)
    expect(lines).toHaveLength(3)
    expect(lines[0]!.className).toContain('jb:w-full')
    expect(lines[2]!.className).toContain('jb:w-3/5')
  })

  it('clamps invalid lines into 1..20', () => {
    const { container, rerender } = render(<Skeleton lines={0} />)
    expect(shapes(container.firstElementChild!)).toHaveLength(1)
    rerender(<Skeleton lines={500} />)
    expect(shapes(container.firstElementChild!)).toHaveLength(20)
  })

  it('renders rect and circle shapes with size variables', () => {
    const { container } = render(
      <>
        <Skeleton variant="rect" />
        <Skeleton variant="circle" />
      </>,
    )
    const [rect, circle] = [...container.querySelectorAll('[data-jimble="skeleton"]')]
    const r = shapes(rect!)[0]!.className
    const c = shapes(circle!)[0]!.className
    expect(r).toContain('--jimble-skeleton-width,100%')
    expect(r).toContain('--jimble-skeleton-height,4rem')
    expect(c).toContain('--jimble-skeleton-width,2.5rem')
    expect(c).toContain('--jimble-skeleton-radius,9999px')
  })

  it('pulses only when motion is allowed', () => {
    const { container } = render(<Skeleton />)
    expect(shapes(container.firstElementChild!)[0]!.className).toContain('jb:motion-safe:animate-pulse')
  })

  it('lets props override aria-hidden', () => {
    const { container } = render(<Skeleton aria-hidden={false} />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'false')
  })

  it('applies classNames to parts and className to the root, and forwards ref', () => {
    const ref = createRef<HTMLSpanElement>()
    render(<Skeleton ref={ref} lines={2} className="root" classNames={{ base: 'b', shape: 's' }} />)
    expect(ref.current).toHaveClass('root', 'b')
    for (const s of shapes(ref.current!)) expect(s).toHaveClass('s')
  })

  it('has no axe violations inside an aria-busy container', async () => {
    const variants: SkeletonVariant[] = ['text', 'rect', 'circle']
    const { container } = render(
      <div aria-busy="true">
        {variants.map((v) => (
          <Skeleton key={v} variant={v} lines={2} />
        ))}
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
