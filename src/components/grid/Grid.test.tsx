import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Grid, gridTemplate } from './Grid'

const root = (container: HTMLElement) => container.firstElementChild as HTMLElement

describe('Grid', () => {
  it('renders one column with a 16px (4-unit) gap by default', () => {
    const { container } = render(
      <Grid>
        <div>a</div>
      </Grid>,
    )
    const el = root(container)
    expect(el).toHaveAttribute('data-jimble', 'grid')
    expect(el.className).toContain('jimble')
    expect(el.className).toContain('jb:grid')
    expect(el.style.gridTemplateColumns).toMatch(/^repeat\(1, minmax\(0(px)?, 1fr\)\)$/)
    expect(el.style.gap).toBe('calc(var(--jimble-spacing, 0.25rem) * 4)')
  })

  it('uses equal-width columns for columns', () => {
    const { container } = render(<Grid columns={2} gap={0} />)
    expect(root(container).style.gridTemplateColumns).toMatch(/^repeat\(2, minmax\(0(px)?, 1fr\)\)$/)
    expect(root(container).style.gap).toBe('calc(var(--jimble-spacing, 0.25rem) * 0)')
  })

  it('uses auto-fit columns for minColumnWidth, capped by the container width', () => {
    expect(gridTemplate(1, '12rem')).toBe('repeat(auto-fit, minmax(min(12rem, 100%), 1fr))')
  })

  it('prefers minColumnWidth over columns, and ignores non-length values', () => {
    expect(gridTemplate(4, '150px')).toBe('repeat(auto-fit, minmax(min(150px, 100%), 1fr))')
    expect(gridTemplate(4, 'calc(1px)')).toBe('repeat(4, minmax(0, 1fr))')
  })

  it('falls back to one column for invalid columns', () => {
    expect(gridTemplate(0, undefined)).toBe('repeat(1, minmax(0, 1fr))')
    expect(gridTemplate(Number.NaN, undefined)).toBe('repeat(1, minmax(0, 1fr))')
    expect(gridTemplate(1.5, undefined)).toBe('repeat(1, minmax(0, 1fr))')
  })

  it('forwards className, rest props, style and ref', () => {
    const ref = createRef<HTMLDivElement>()
    render(<Grid ref={ref} className="mine" data-testid="g" style={{ rowGap: '1px' }} />)
    const el = screen.getByTestId('g')
    expect(ref.current).toBe(el)
    expect(el).toHaveClass('mine')
    expect(el.style.rowGap).toBe('1px')
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <Grid columns={2}>
        <div>a</div>
        <div>b</div>
      </Grid>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
