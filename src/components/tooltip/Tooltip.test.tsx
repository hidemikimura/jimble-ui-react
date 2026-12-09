import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Tooltip } from './Tooltip'

const popupOf = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-part="popup"]')!
const isOpen = (el: HTMLElement) => el.matches(':popover-open')

afterEach(() => {
  vi.useRealTimers()
})

describe('Tooltip', () => {
  it('wires aria-describedby of the child to the tooltip id', () => {
    const { container } = render(
      <Tooltip text="変更内容を保存します">
        <button type="button" aria-describedby="other">
          保存
        </button>
      </Tooltip>,
    )
    const popup = popupOf(container)
    const button = screen.getByRole('button', { name: '保存' })
    expect(popup).toHaveAttribute('role', 'tooltip')
    expect(popup).toHaveAttribute('popover', 'manual')
    expect(popup).toHaveTextContent('変更内容を保存します')
    expect(button.getAttribute('aria-describedby')!.split(' ')).toEqual(['other', popup.id])
    expect(button).toHaveAccessibleDescription(/変更内容を保存します/)
  })

  it('does not describe the child when text is empty', () => {
    render(
      <Tooltip text="">
        <button type="button">保存</button>
      </Tooltip>,
    )
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-describedby')
  })

  it('opens immediately on focus and closes on blur', async () => {
    const onOpenChange = vi.fn()
    const { container } = render(
      <Tooltip text="ヘルプを開く" onOpenChange={onOpenChange}>
        <a href="#help">ヘルプ</a>
      </Tooltip>,
    )
    await userEvent.tab()
    const root = container.firstElementChild!
    expect(isOpen(popupOf(container))).toBe(true)
    expect(root).toHaveAttribute('data-open')
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    await userEvent.tab()
    expect(isOpen(popupOf(container))).toBe(false)
    expect(root).not.toHaveAttribute('data-open')
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(onOpenChange).toHaveBeenCalledTimes(2)
  })

  it('closes on Escape without propagating it', async () => {
    const outer = vi.fn((e: KeyboardEvent) => e.key)
    document.addEventListener('keydown', outer)
    const { container } = render(
      <Tooltip text="削除">
        <button type="button">削除</button>
      </Tooltip>,
    )
    await userEvent.tab()
    expect(isOpen(popupOf(container))).toBe(true)
    await userEvent.keyboard('{Escape}')
    expect(isOpen(popupOf(container))).toBe(false)
    expect(outer.mock.results.map((r) => r.value)).not.toContain('Escape')
    document.removeEventListener('keydown', outer)
  })

  it('shows on hover after the delay and hides after leaving', () => {
    vi.useFakeTimers()
    const { container } = render(
      <Tooltip text="説明" delay={300}>
        <button type="button">対象</button>
      </Tooltip>,
    )
    const root = container.firstElementChild!
    fireEvent.pointerEnter(root, { pointerType: 'mouse' })
    act(() => vi.advanceTimersByTime(299))
    expect(isOpen(popupOf(container))).toBe(false)
    act(() => vi.advanceTimersByTime(1))
    expect(isOpen(popupOf(container))).toBe(true)
    fireEvent.pointerLeave(root, { pointerType: 'mouse' })
    act(() => vi.advanceTimersByTime(120))
    expect(isOpen(popupOf(container))).toBe(false)
  })

  it('stays open while the pointer moves onto the tooltip', () => {
    vi.useFakeTimers()
    const { container } = render(
      <Tooltip text="説明" delay={0}>
        <button type="button">対象</button>
      </Tooltip>,
    )
    const root = container.firstElementChild!
    fireEvent.pointerEnter(root, { pointerType: 'mouse' })
    expect(isOpen(popupOf(container))).toBe(true)
    fireEvent.pointerLeave(root, { pointerType: 'mouse' })
    fireEvent.pointerEnter(popupOf(container), { pointerType: 'mouse' })
    act(() => vi.advanceTimersByTime(500))
    expect(isOpen(popupOf(container))).toBe(true)
  })

  it('ignores touch hover (shown on focus instead)', () => {
    vi.useFakeTimers()
    const { container } = render(
      <Tooltip text="説明" delay={0}>
        <button type="button">対象</button>
      </Tooltip>,
    )
    fireEvent.pointerEnter(container.firstElementChild!, { pointerType: 'touch' })
    expect(isOpen(popupOf(container))).toBe(false)
  })

  it('does not open when disabled', async () => {
    const { container } = render(
      <Tooltip text="説明" disabled>
        <button type="button">対象</button>
      </Tooltip>,
    )
    await userEvent.tab()
    expect(isOpen(popupOf(container))).toBe(false)
  })

  it('supports controlled open', () => {
    const { container, rerender } = render(
      <Tooltip text="説明" open>
        <button type="button">対象</button>
      </Tooltip>,
    )
    expect(isOpen(popupOf(container))).toBe(true)
    rerender(
      <Tooltip text="説明" open={false}>
        <button type="button">対象</button>
      </Tooltip>,
    )
    expect(isOpen(popupOf(container))).toBe(false)
  })

  it('reflects placement and multiline', () => {
    const { container } = render(
      <Tooltip text={'1 行目\n2 行目'} placement="left" multiline>
        <button type="button">対象</button>
      </Tooltip>,
    )
    expect(container.firstElementChild).toHaveAttribute('data-placement', 'left')
    expect(popupOf(container)).toHaveClass('jb:whitespace-pre-line')
  })

  it('gives each tooltip a unique anchor name', () => {
    const { container } = render(
      <>
        <Tooltip text="a">
          <button type="button">a</button>
        </Tooltip>
        <Tooltip text="b">
          <button type="button">b</button>
        </Tooltip>
      </>,
    )
    const [t1] = [...container.querySelectorAll<HTMLElement>('[data-part="trigger"]')] as [HTMLElement]
    const [p1, p2] = [...container.querySelectorAll<HTMLElement>('[data-part="popup"]')] as [
      HTMLElement,
      HTMLElement,
    ]
    expect(p1.id).not.toBe(p2.id)
    expect(t1.style.getPropertyValue('anchor-name') || t1.getAttribute('style')).toContain(p1.id)
  })

  it('warns when the child is not focusable', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(
      <Tooltip text="説明">
        <span>文字</span>
      </Tooltip>,
    )
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('フォーカス'))
    spy.mockRestore()
  })

  it('applies classNames to parts and forwards ref', () => {
    const ref = createRef<HTMLSpanElement>()
    const { container } = render(
      <Tooltip ref={ref} text="説明" className="root" classNames={{ base: 'b', trigger: 't', popup: 'p' }}>
        <button type="button">対象</button>
      </Tooltip>,
    )
    expect(ref.current).toBeInstanceOf(HTMLSpanElement)
    expect(ref.current).toHaveClass('jimble', 'root', 'b')
    expect(ref.current).toHaveAttribute('data-jimble', 'tooltip')
    expect(container.querySelector('[data-part="trigger"]')).toHaveClass('t')
    expect(popupOf(container)).toHaveClass('p')
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <Tooltip text="変更内容を保存します" open>
          <button type="button">保存</button>
        </Tooltip>
        <Tooltip text="ヘルプを開く">
          <a href="#help">ヘルプ</a>
        </Tooltip>
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
