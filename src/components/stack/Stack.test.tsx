import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { gapUnits } from './layout'
import { Stack } from './Stack'

const root = (container: HTMLElement) => container.firstElementChild as HTMLElement

describe('Stack', () => {
  it('renders a vertical flex box with a 4-unit gap by default', () => {
    const { container } = render(
      <Stack>
        <div>a</div>
        <div>b</div>
      </Stack>,
    )
    const el = root(container)
    expect(el).toHaveAttribute('data-jimble', 'stack')
    expect(el.className).toContain('jimble')
    expect(el.className).toContain('jb:flex-col')
    expect(el.style.gap).toBe('calc(var(--jimble-spacing, 0.25rem) * 4)')
  })

  it('maps direction, gap, align, justify and wrap to classes and style', () => {
    const { container } = render(
      <Stack direction="horizontal" gap={2} align="center" justify="between" wrap>
        <span>a</span>
      </Stack>,
    )
    const el = root(container)
    expect(el.className).toContain('jb:flex-row')
    expect(el.className).toContain('jb:items-center')
    expect(el.className).toContain('jb:justify-between')
    expect(el.className).toContain('jb:flex-wrap')
    expect(el.style.gap).toBe('calc(var(--jimble-spacing, 0.25rem) * 2)')
  })

  it('does not set align-items unless align is given (stretch by default)', () => {
    const { container } = render(<Stack />)
    expect(root(container).className).not.toMatch(/jb:items-/)
  })

  it('inherits font and color from the surrounding context', () => {
    const { container } = render(<Stack />)
    expect(root(container).className).toContain('jb:[font-family:inherit]')
    expect(root(container).className).toContain('jb:[color:inherit]')
  })

  it('treats invalid gap values as the default (4)', () => {
    expect(gapUnits('3')).toBe(3)
    expect(gapUnits(0)).toBe(0)
    expect(gapUnits(1.5)).toBe(1.5)
    expect(gapUnits('abc')).toBe(4)
    expect(gapUnits(-1)).toBe(4)
    expect(gapUnits(undefined)).toBe(4)
  })

  it('lets the user style override the gap and forwards className, rest props and ref', () => {
    const ref = createRef<HTMLDivElement>()
    render(<Stack ref={ref} className="mine" style={{ gap: '3px' }} data-testid="s" />)
    const el = screen.getByTestId('s')
    expect(ref.current).toBe(el)
    expect(el).toHaveClass('mine')
    expect(el.style.gap).toBe('3px')
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <Stack>
        <p>a</p>
        <p>b</p>
      </Stack>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
