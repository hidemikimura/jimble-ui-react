import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Button } from '../button'
import { Option, Select } from '../select'
import { Popover, type PopoverProps } from '.'

function setup(props: Partial<PopoverProps> = {}) {
  const user = userEvent.setup()
  const utils = render(
    <>
      <Popover trigger={<Button>絞り込み</Button>} heading="絞り込み" {...props}>
        {props.children ?? (
          <>
            <input aria-label="キーワード" />
            <button type="button" data-popover-close>
              適用
            </button>
          </>
        )}
      </Popover>
      <button type="button">外</button>
    </>,
  )
  const trigger = screen.getByRole('button', { name: '絞り込み' })
  const panel = utils.container.querySelector<HTMLElement>('[data-part="panel"]')!
  const isOpen = () => panel.matches(':popover-open')
  return { ...utils, user, trigger, panel, isOpen, outside: screen.getByRole('button', { name: '外' }) }
}

describe('Popover: open and close', () => {
  it('opens on trigger click and closes on a second click; the trigger announces a dialog', async () => {
    const onClose = vi.fn()
    const { user, trigger, panel, isOpen } = setup({ onClose })
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute('aria-controls', panel.id)
    await user.click(trigger)
    expect(isOpen()).toBe(true)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await user.click(trigger)
    expect(isOpen()).toBe(false)
    expect(onClose).toHaveBeenCalledWith('trigger')
  })

  it('renders a dialog named by heading, or by label', () => {
    const a = setup()
    const named = screen.getByRole('dialog', { hidden: true })
    const headingId = named.getAttribute('aria-labelledby')!
    expect(document.getElementById(headingId)).toHaveTextContent('絞り込み')
    a.unmount()
    setup({ heading: undefined, label: 'キーボードの操作' })
    const dialog = screen.getByRole('dialog', { hidden: true })
    expect(dialog).toHaveAttribute('aria-label', 'キーボードの操作')
    expect(dialog.querySelector('[data-part="header"]')).toBeNull()
  })

  it('focuses the first focusable content element on open, or the data-autofocus element', async () => {
    const a = setup()
    await a.user.click(a.trigger)
    expect(screen.getByRole('textbox', { name: 'キーワード' })).toHaveFocus()
    a.unmount()
    const b = setup({
      heading: undefined,
      label: '確認',
      children: (
        <>
          <button type="button">削除する</button>
          <button type="button" data-autofocus>
            キャンセル
          </button>
        </>
      ),
    })
    await b.user.click(b.trigger)
    expect(screen.getByRole('button', { name: 'キャンセル' })).toHaveFocus()
  })

  it('focuses the panel itself when nothing inside is focusable', async () => {
    const { user, trigger, panel } = setup({ heading: undefined, label: '補足', children: <p>文字だけ</p> })
    await user.click(trigger)
    expect(panel).toHaveFocus()
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    const onClose = vi.fn()
    const { user, trigger, isOpen } = setup({ onClose })
    await user.click(trigger)
    await user.keyboard('{Escape}')
    expect(isOpen()).toBe(false)
    expect(trigger).toHaveFocus()
    expect(onClose).toHaveBeenCalledWith('escape')
  })

  it('does not close on Escape while composing with an IME', async () => {
    const { user, trigger, isOpen } = setup()
    await user.click(trigger)
    fireEvent.keyDown(document.activeElement!, { key: 'Escape', isComposing: true })
    expect(isOpen()).toBe(true)
  })

  it('closes on outside click (reason outside) without moving focus to the trigger', async () => {
    const onClose = vi.fn()
    const { user, trigger, isOpen, outside } = setup({ onClose })
    await user.click(trigger)
    await user.click(outside)
    expect(isOpen()).toBe(false)
    expect(outside).toHaveFocus()
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledWith('outside')
  })

  it('closes when Tab leaves the panel (reason tab), but not when Tab moves inside it', async () => {
    const onClose = vi.fn()
    const { user, trigger, isOpen, outside } = setup({ onClose })
    await user.click(trigger)
    expect(screen.getByRole('textbox', { name: 'キーワード' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: '適用' })).toHaveFocus()
    expect(isOpen()).toBe(true)
    await user.tab()
    expect(outside).toHaveFocus()
    expect(isOpen()).toBe(false)
    expect(onClose).toHaveBeenCalledWith('tab')
  })

  it('closes via data-popover-close and the close button, returning focus to the trigger', async () => {
    const onClose = vi.fn()
    const { user, trigger, isOpen } = setup({ onClose })
    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: '適用' }))
    expect(isOpen()).toBe(false)
    expect(trigger).toHaveFocus()
    expect(onClose).toHaveBeenLastCalledWith('close-button')
    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: '閉じる' }))
    expect(isOpen()).toBe(false)
    expect(trigger).toHaveFocus()
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('hides the close button with hideCloseButton', () => {
    const { container } = setup({ hideCloseButton: true })
    expect(container.querySelector('[data-part="close-button"]')).toBeNull()
    expect(container.querySelector('[data-part="heading"]')).toHaveTextContent('絞り込み')
  })

  it('stays open while an inner Select is opened, used and closed with Escape', async () => {
    const onChange = vi.fn()
    const { user, trigger, isOpen } = setup({
      children: (
        <Select aria-label="状態" defaultValue="all" onValueChange={onChange}>
          <Option value="all">すべて</Option>
          <Option value="new">新規</Option>
        </Select>
      ),
    })
    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: /状態/ }))
    await user.click(screen.getByRole('option', { name: '新規' }))
    expect(onChange).toHaveBeenCalledWith('new')
    expect(isOpen()).toBe(true)
    await user.click(screen.getByRole('button', { name: /状態/ }))
    await user.keyboard('{Escape}')
    expect(isOpen()).toBe(true)
    await user.keyboard('{Escape}')
    expect(isOpen()).toBe(false)
  })
})

describe('Popover: controlled and props', () => {
  it('supports controlled open and reports api when the parent closes it', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    function Controlled() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen((v) => !v)}>
            外から切り替え
          </button>
          <Popover trigger={<Button>開く</Button>} label="設定" open={open} onOpenChange={setOpen} onClose={onClose}>
            <p>中身</p>
          </Popover>
        </>
      )
    }
    const { container } = render(<Controlled />)
    const panel = container.querySelector<HTMLElement>('[data-part="panel"]')!
    await user.click(screen.getByRole('button', { name: '開く' }))
    expect(panel.matches(':popover-open')).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: '外から切り替え' }))
    expect(panel.matches(':popover-open')).toBe(false)
    expect(onClose).toHaveBeenCalledWith('api')
  })

  it('opens initially with defaultOpen', () => {
    const { isOpen } = setup({ defaultOpen: true })
    expect(isOpen()).toBe(true)
  })

  it('applies className, classNames, placement and forwards ref to the root', () => {
    const ref = createRef<HTMLSpanElement>()
    const { container } = setup({
      ref,
      className: 'extra',
      placement: 'bottom-end',
      classNames: { panel: 'p-x', header: 'h-x', heading: 'hd-x', 'close-button': 'c-x', anchor: 'a-x', body: 'b-x' },
    })
    const root = container.firstElementChild as HTMLElement
    expect(ref.current).toBe(root)
    expect(root).toHaveAttribute('data-jimble', 'popover')
    expect(root).toHaveAttribute('data-placement', 'bottom-end')
    expect(root.className).toContain('jimble')
    expect(root.className).toContain('extra')
    const panel = root.querySelector('[data-part="panel"]')!
    expect(panel.className).toContain('p-x')
    expect(panel.className).toContain('jb:[position-area:bottom_span-left]')
    for (const [part, cls] of [
      ['header', 'h-x'],
      ['heading', 'hd-x'],
      ['close-button', 'c-x'],
      ['anchor', 'a-x'],
      ['body', 'b-x'],
    ]) {
      expect(root.querySelector(`[data-part="${part}"]`)!.className).toContain(cls)
    }
  })

  it('sets the open state on the root as data-open', async () => {
    const { user, trigger, container } = setup()
    const root = container.firstElementChild as HTMLElement
    expect(root).not.toHaveAttribute('data-open')
    await user.click(trigger)
    expect(root).toHaveAttribute('data-open')
  })
})

describe('Popover: accessibility (axe)', () => {
  it('has no violations closed and open', async () => {
    const { user, trigger, container } = setup()
    expect(await axe(container)).toHaveNoViolations()
    await user.click(trigger)
    expect(await axe(container)).toHaveNoViolations()
  })
})
