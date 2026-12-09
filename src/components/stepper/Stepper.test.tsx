import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Step, Stepper, type StepperProps } from './Stepper'

function Booking(props: Partial<StepperProps> & { errorAt?: string; disabledAt?: string }) {
  const { errorAt, disabledAt, ...rest } = props
  return (
    <Stepper label="予約の登録" {...rest}>
      <Step value="shop" description="渋谷店" error={errorAt === 'shop'} disabled={disabledAt === 'shop'}>
        店舗
      </Step>
      <Step value="plan" description="カット 60 分" error={errorAt === 'plan'} disabled={disabledAt === 'plan'}>
        プラン
      </Step>
      <Step value="date">日時</Step>
      <Step value="confirm">確認</Step>
    </Stepper>
  )
}

const items = () => screen.getAllByRole('listitem')
const labelText = (li: HTMLElement) =>
  li.querySelector('[data-part="label"]')!.textContent!.replace(/\s+/g, ' ').trim()

afterEach(() => vi.restoreAllMocks())

describe('Stepper: status', () => {
  it('marks steps before value complete, value current (aria-current=step), and after upcoming', () => {
    render(<Booking value="plan" />)
    const nav = screen.getByRole('navigation', { name: '予約の登録' })
    expect(nav).toHaveAttribute('data-jimble', 'stepper')
    expect(nav.className).toContain('jimble')
    expect(nav.querySelector('ol')).not.toBeNull()
    const [a, b, c] = items()
    expect(labelText(a!)).toContain('1/4')
    expect(labelText(a!)).toContain('：済')
    expect(labelText(b!)).toContain('：現在')
    expect(labelText(c!)).toContain('：未')
    expect(b).toHaveAttribute('aria-current', 'step')
    expect(a).not.toHaveAttribute('aria-current')
    expect(a).toHaveAttribute('data-status', 'complete')
  })

  it('reads as "3/4 日時：現在" (position, name, status)', () => {
    render(<Booking value="date" />)
    expect(labelText(items()[2]!)).toBe('3/4 日時：現在')
  })

  it('uses the default label from the dictionary', () => {
    render(
      <Stepper>
        <Step>A</Step>
      </Stepper>,
    )
    expect(screen.getByRole('navigation', { name: '進行状況' })).toBeInTheDocument()
  })

  it('makes the first step current for an empty value and none current for an unknown value', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { rerender } = render(<Booking value="" />)
    expect(items()[0]).toHaveAttribute('aria-current', 'step')
    rerender(<Booking value="zzz" />)
    expect(items().every((li) => !li.hasAttribute('aria-current'))).toBe(true)
    expect(labelText(items()[0]!)).toContain('：未')
    expect(warn).toHaveBeenCalled()
  })

  it('uses the position number as the value when value is omitted', () => {
    render(
      <Stepper value="2">
        <Step>A</Step>
        <Step>B</Step>
      </Stepper>,
    )
    expect(items()[1]).toHaveAttribute('aria-current', 'step')
  })

  it('updates the total when steps are added', () => {
    const { rerender } = render(
      <Stepper value="a">
        <Step value="a">A</Step>
      </Stepper>,
    )
    expect(labelText(items()[0]!)).toContain('1/1')
    rerender(
      <Stepper value="a">
        <Step value="a">A</Step>
        <Step value="b">B</Step>
      </Stepper>,
    )
    expect(labelText(items()[0]!)).toContain('1/2')
  })

  it('shows a check for complete, a warning icon for error, and numbers otherwise (hidden from AT)', () => {
    render(<Booking value="date" errorAt="plan" />)
    const indicator = (i: number) => items()[i]!.querySelector('[data-part="indicator"]')!
    expect(indicator(0).querySelector('svg')).not.toBeNull()
    expect(indicator(1).querySelector('svg')).not.toBeNull()
    expect(labelText(items()[1]!)).toContain('：エラーあり')
    expect(items()[1]).toHaveAttribute('data-error')
    expect(indicator(2).textContent).toBe('3')
    expect(indicator(3).textContent).toBe('4')
    expect(indicator(2)).toHaveAttribute('aria-hidden', 'true')
  })

  it('has no connector on the last step, and uses the complete color for complete connectors', () => {
    render(<Booking value="date" />)
    expect(items()[3]!.querySelector('[data-part="connector"]')).toBeNull()
    const done = items()[0]!.querySelector('[data-part="connector"]')!.className
    const todo = items()[2]!.querySelector('[data-part="connector"]')!.className
    expect(done).toContain('--jimble-stepper-complete-color')
    expect(todo).toContain('--jimble-stepper-connector-color')
  })

  it('renders the description only when given', () => {
    render(<Booking value="shop" />)
    expect(items()[0]!.querySelector('[data-part="description"]')).toHaveTextContent('渋谷店')
    expect(items()[2]!.querySelector('[data-part="description"]')).toBeNull()
  })
})

describe('Stepper: navigable', () => {
  it('is display-only by default (no buttons)', () => {
    render(<Booking value="plan" />)
    expect(screen.queryAllByRole('button')).toHaveLength(0)
  })

  it('turns only complete steps into buttons that call onStepChange (also with Enter)', async () => {
    const onStepChange = vi.fn()
    render(<Booking value="date" navigable onStepChange={onStepChange} />)
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(2)
    expect(items()[2]!.querySelector('button')).toBeNull()
    expect(items()[3]!.querySelector('button')).toBeNull()
    await userEvent.click(buttons[0]!)
    buttons[1]!.focus()
    await userEvent.keyboard('{Enter}')
    expect(onStepChange.mock.calls).toEqual([['shop'], ['plan']])
    // value は変えない（アプリが決める）
    expect(items()[2]).toHaveAttribute('aria-current', 'step')
  })

  it('does not make disabled complete steps selectable', () => {
    render(<Booking value="date" navigable disabledAt="shop" />)
    expect(items()[0]!.querySelector('button')).toBeNull()
    expect(items()[1]!.querySelector('button')).not.toBeNull()
  })

  it('keeps complete steps with errors selectable (to go back and fix them)', () => {
    render(<Booking value="date" navigable errorAt="shop" />)
    expect(items()[0]!.querySelector('button')).not.toBeNull()
  })
})

describe('Stepper: orientation and size', () => {
  it('stacks vertically for orientation="vertical"', () => {
    render(<Booking value="shop" orientation="vertical" />)
    const ol = screen.getByRole('list')
    expect(ol.className).toContain('jb:flex-col')
    expect(items()[0]).toHaveAttribute('data-vertical')
  })

  it('lays out horizontally by default', () => {
    render(<Booking value="shop" />)
    expect(screen.getByRole('list').className).not.toContain('jb:flex-col')
    expect(items()[0]).not.toHaveAttribute('data-vertical')
  })

  it('stacks vertically when the stepper is narrower than 512px', () => {
    let callback: ResizeObserverCallback = () => {}
    const original = globalThis.ResizeObserver
    globalThis.ResizeObserver = class {
      constructor(cb: ResizeObserverCallback) {
        callback = cb
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver
    try {
      render(<Booking value="shop" />)
      act(() => callback([{ contentRect: { width: 300 } } as ResizeObserverEntry], {} as ResizeObserver))
      expect(screen.getByRole('list').className).toContain('jb:flex-col')
      act(() => callback([{ contentRect: { width: 800 } } as ResizeObserverEntry], {} as ResizeObserver))
      expect(screen.getByRole('list').className).not.toContain('jb:flex-col')
    } finally {
      globalThis.ResizeObserver = original
    }
  })

  it('uses a smaller indicator for size="sm"', () => {
    render(<Booking value="shop" size="sm" />)
    expect(items()[0]!.querySelector('[data-part="indicator"]')!.className).toContain('jb:size-6')
  })
})

describe('Stepper: parts and refs', () => {
  it('applies classNames to parts and forwards refs', () => {
    const navRef = createRef<HTMLElement>()
    const stepRef = createRef<HTMLLIElement>()
    render(
      <Stepper ref={navRef} value="a" className="mine" classNames={{ list: 'list-cls' }}>
        <Step ref={stepRef} value="a" classNames={{ indicator: 'ind-cls', label: 'label-cls' }}>
          A
        </Step>
      </Stepper>,
    )
    expect(navRef.current?.tagName).toBe('NAV')
    expect(navRef.current).toHaveClass('mine')
    expect(screen.getByRole('list')).toHaveClass('list-cls')
    expect(stepRef.current?.tagName).toBe('LI')
    expect(stepRef.current!.querySelector('[data-part="indicator"]')).toHaveClass('ind-cls')
    expect(stepRef.current!.querySelector('[data-part="label"]')).toHaveClass('label-cls')
  })
})

describe('Stepper: accessibility', () => {
  it('has no axe violations (horizontal + navigable + error, vertical)', async () => {
    const a = render(<Booking value="plan" navigable errorAt="date" />)
    expect(await axe(a.container)).toHaveNoViolations()
    a.unmount()
    const b = render(<Booking value="date" orientation="vertical" />)
    expect(await axe(b.container)).toHaveNoViolations()
  })
})
