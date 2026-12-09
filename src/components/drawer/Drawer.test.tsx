import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { topModal } from '../../internal/modal-stack'
import { Drawer } from './Drawer'

const drawerEl = () => document.querySelector('dialog') as HTMLDialogElement
const cancel = (el: HTMLElement) =>
  act(() => {
    el.dispatchEvent(new Event('cancel', { cancelable: true }))
  })
const flush = () => act(() => new Promise<void>((r) => setTimeout(r, 0)))

afterEach(() => {
  document.documentElement.removeAttribute('style')
})

describe('Drawer open/close', () => {
  it('opens as a modal from controlled open and locks scroll', () => {
    const { rerender } = render(<Drawer title="注文 #1024" open={false} />)
    const drawer = drawerEl()
    expect(drawer).toHaveAttribute('data-jimble', 'drawer')
    expect(drawer).toHaveClass('jimble')
    rerender(<Drawer title="注文 #1024" open />)
    expect(drawer.open).toBe(true)
    expect(topModal()).toBe(drawer)
    expect(document.documentElement.style.overflow).toBe('hidden')
    rerender(<Drawer title="注文 #1024" open={false} />)
    expect(drawer.open).toBe(false)
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('closes on Escape, close button, data-dialog-close and backdrop click with reasons', async () => {
    const onClose = vi.fn()
    function Harness() {
      const [open, setOpen] = useState(true)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            開く
          </button>
          <Drawer
            title="絞り込み"
            open={open}
            onOpenChange={setOpen}
            onClose={onClose}
            footer={
              <button type="button" data-dialog-close>
                適用
              </button>
            }
          />
        </>
      )
    }
    render(<Harness />)
    const open = () => userEvent.click(screen.getByRole('button', { name: '開く', hidden: true }))

    cancel(drawerEl())
    expect(onClose).toHaveBeenLastCalledWith('escape', '')
    await open()
    await userEvent.click(screen.getByRole('button', { name: '閉じる' }))
    expect(onClose).toHaveBeenLastCalledWith('action', '')
    await open()
    await userEvent.click(screen.getByRole('button', { name: '適用' }))
    expect(onClose).toHaveBeenLastCalledWith('action', '')
    await open()
    fireEvent.pointerDown(drawerEl())
    fireEvent.click(drawerEl())
    expect(onClose).toHaveBeenLastCalledWith('backdrop', '')
    expect(drawerEl().open).toBe(false)
  })

  it('stays open with onCloseRequest preventDefault and ignores backdrop with staticBackdrop', () => {
    render(<Drawer title="a" defaultOpen staticBackdrop onCloseRequest={(r) => r.reason === 'escape' && r.preventDefault()} />)
    cancel(drawerEl())
    fireEvent.pointerDown(drawerEl())
    fireEvent.click(drawerEl())
    expect(drawerEl().open).toBe(true)
  })

  it('restores focus to the trigger after closing', async () => {
    function Harness() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            詳細を開く
          </button>
          <Drawer title="詳細" open={open} onOpenChange={setOpen} />
        </>
      )
    }
    render(<Harness />)
    const trigger = screen.getByRole('button', { name: '詳細を開く' })
    await userEvent.click(trigger)
    const close = screen.getByRole('button', { name: '閉じる' })
    close.focus()
    await userEvent.click(close)
    await flush()
    expect(trigger).toHaveFocus()
  })
})

describe('Drawer placement and size', () => {
  it('defaults to end placement with md width', () => {
    render(<Drawer title="a" />)
    const drawer = drawerEl()
    expect(drawer).toHaveAttribute('data-placement', 'end')
    expect(drawer.className).toContain('jb:ms-auto')
    expect(drawer.className).toContain('28rem')
  })

  it('applies start placement and size', () => {
    render(<Drawer title="a" placement="start" size="sm" />)
    expect(drawerEl()).toHaveAttribute('data-placement', 'start')
    expect(drawerEl().className).toContain('jb:me-auto')
    expect(drawerEl().className).toContain('20rem')
  })

  it('uses full width without size width for top and bottom', () => {
    render(<Drawer title="a" placement="bottom" size="lg" />)
    expect(drawerEl().className).toContain('jb:mt-auto')
    expect(drawerEl().className).toContain('jb:w-full')
    expect(drawerEl().className).not.toContain('40rem')
    expect(drawerEl().querySelector('[data-part="panel"]')!.className).toContain('80dvh')
  })
})

describe('Drawer accessibility and refs', () => {
  it('applies classNames and forwards ref', () => {
    const ref = createRef<HTMLDialogElement>()
    render(<Drawer title="a" ref={ref} classNames={{ body: 'my-body' }} />)
    expect(ref.current).toBe(drawerEl())
    expect(drawerEl().querySelector('[data-part="body"]')).toHaveClass('my-body')
  })

  it('is named by its title and has no axe violations when open', async () => {
    const { container } = render(
      <Drawer title="注文 #1024" defaultOpen footer={<button type="button">閉じる操作</button>}>
        株式会社サンプル
      </Drawer>,
    )
    expect(screen.getByRole('dialog', { name: '注文 #1024' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
