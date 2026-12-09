import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { topModal } from '../../internal/modal-stack'
import { Dialog, type DialogProps } from './Dialog'

const cancel = (el: HTMLElement) => {
  const event = new Event('cancel', { cancelable: true })
  act(() => {
    el.dispatchEvent(event)
  })
  return event
}
const flush = () => act(() => new Promise<void>((r) => setTimeout(r, 0)))
const dialogEl = () => document.querySelector('dialog') as HTMLDialogElement

function Controlled(props: Partial<DialogProps> & { initial?: boolean }) {
  const { initial = false, ...rest } = props
  const [open, setOpen] = useState(initial)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        開く
      </button>
      <Dialog title="設定" {...rest} open={open} onOpenChange={(o, r) => (setOpen(o), rest.onOpenChange?.(o, r))}>
        本文
      </Dialog>
    </>
  )
}

afterEach(() => {
  document.documentElement.removeAttribute('style')
})

describe('Dialog open/close', () => {
  it('opens as a modal when controlled open becomes true and closes when false', () => {
    const { rerender } = render(<Dialog title="設定" open={false} />)
    const dialog = dialogEl()
    expect(dialog.open).toBe(false)
    expect(dialog).toHaveAttribute('data-jimble', 'dialog')
    expect(dialog).toHaveClass('jimble')
    rerender(<Dialog title="設定" open />)
    expect(dialog.open).toBe(true)
    expect(topModal()).toBe(dialog)
    rerender(<Dialog title="設定" open={false} />)
    expect(dialog.open).toBe(false)
    expect(topModal()).toBeUndefined()
  })

  it('supports uncontrolled defaultOpen and closes by the close button', async () => {
    const onOpenChange = vi.fn()
    const onClose = vi.fn()
    render(<Dialog title="設定" defaultOpen onOpenChange={onOpenChange} onClose={onClose} />)
    expect(dialogEl().open).toBe(true)
    await userEvent.click(screen.getByRole('button', { name: '閉じる' }))
    expect(dialogEl().open).toBe(false)
    expect(onOpenChange).toHaveBeenCalledWith(false, 'action')
    expect(onClose).toHaveBeenCalledWith('action', '')
  })

  it('closes on Escape (cancel event) with reason escape and prevents native close', () => {
    const onClose = vi.fn()
    render(<Controlled initial onClose={onClose} />)
    const event = cancel(dialogEl())
    expect(event.defaultPrevented).toBe(true)
    expect(dialogEl().open).toBe(false)
    expect(onClose).toHaveBeenCalledWith('escape', '')
  })

  it('stays open when onCloseRequest calls preventDefault', async () => {
    const onCloseRequest = vi.fn((req: { preventDefault(): void }) => req.preventDefault())
    render(<Dialog title="設定" defaultOpen onCloseRequest={onCloseRequest} />)
    cancel(dialogEl())
    await userEvent.click(screen.getByRole('button', { name: '閉じる' }))
    expect(onCloseRequest).toHaveBeenCalledTimes(2)
    expect(onCloseRequest.mock.calls[0]?.[0]).toMatchObject({ reason: 'escape' })
    expect(dialogEl().open).toBe(true)
  })

  it('stays open in controlled mode when the parent ignores onOpenChange', () => {
    const onOpenChange = vi.fn()
    render(<Dialog title="設定" open onOpenChange={onOpenChange} />)
    cancel(dialogEl())
    expect(onOpenChange).toHaveBeenCalledWith(false, 'escape')
    expect(dialogEl().open).toBe(true)
  })

  it('does not close on Escape while IME is composing (R6)', async () => {
    render(
      <Dialog title="入力" defaultOpen>
        <input aria-label="名前" />
      </Dialog>,
    )
    const input = screen.getByRole('textbox', { name: '名前' })
    fireEvent.compositionStart(input)
    cancel(dialogEl())
    expect(dialogEl().open).toBe(true)
    fireEvent.compositionEnd(input)
    await flush()
    cancel(dialogEl())
    expect(dialogEl().open).toBe(false)
  })

  it('closes on backdrop click only when both press and release are on the backdrop', () => {
    const onClose = vi.fn()
    render(<Dialog title="設定" defaultOpen onClose={onClose} />)
    const dialog = dialogEl()
    // 本文で押して背景で離した（ドラッグ）: 閉じない
    fireEvent.pointerDown(screen.getByText('設定'))
    fireEvent.click(dialog)
    expect(dialog.open).toBe(true)
    fireEvent.pointerDown(dialog)
    fireEvent.click(dialog)
    expect(dialog.open).toBe(false)
    expect(onClose).toHaveBeenCalledWith('backdrop', '')
  })

  it('ignores backdrop clicks with staticBackdrop and alert', () => {
    const { rerender } = render(<Dialog title="a" defaultOpen staticBackdrop />)
    fireEvent.pointerDown(dialogEl())
    fireEvent.click(dialogEl())
    expect(dialogEl().open).toBe(true)
    rerender(<Dialog title="a" defaultOpen alert />)
    fireEvent.pointerDown(dialogEl())
    fireEvent.click(dialogEl())
    expect(dialogEl().open).toBe(true)
  })

  it('closes when an element with data-dialog-close is clicked', async () => {
    const onClose = vi.fn()
    render(
      <Dialog
        title="設定"
        defaultOpen
        onClose={onClose}
        footer={
          <button type="button" data-dialog-close>
            <span>キャンセル</span>
          </button>
        }
      />,
    )
    await userEvent.click(screen.getByText('キャンセル'))
    expect(dialogEl().open).toBe(false)
    expect(onClose).toHaveBeenCalledWith('action', '')
  })

  it('syncs state when the native dialog closes itself (form method="dialog")', () => {
    const onOpenChange = vi.fn()
    render(<Dialog title="設定" defaultOpen onOpenChange={onOpenChange} />)
    act(() => dialogEl().close('ok'))
    expect(onOpenChange).toHaveBeenCalledWith(false, 'api')
    expect(dialogEl().open).toBe(false)
  })
})

describe('Dialog naming and roles', () => {
  it('wires title and description via aria-labelledby / aria-describedby', () => {
    render(<Dialog title="設定を保存しますか？" description="メンバーにも反映されます" defaultOpen />)
    const dialog = screen.getByRole('dialog', { name: '設定を保存しますか？' })
    expect(dialog).toHaveAccessibleDescription('メンバーにも反映されます')
  })

  it('uses alertdialog and describes it by the body when alert', () => {
    render(
      <Dialog title="削除しますか？" alert defaultOpen>
        元に戻せません。
      </Dialog>,
    )
    const dialog = screen.getByRole('alertdialog', { name: '削除しますか？' })
    expect(dialog).toHaveAccessibleDescription('元に戻せません。')
  })

  it('warns in dev when there is no accessible name', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<Dialog />)
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('aria-label'))
    spy.mockRestore()
  })

  it('hides the close button with hideCloseButton', () => {
    render(<Dialog title="a" defaultOpen hideCloseButton />)
    expect(screen.queryByRole('button', { name: '閉じる' })).toBeNull()
  })
})

describe('Dialog side effects', () => {
  it('locks body scroll while open with ref counting across dialogs', () => {
    const root = document.documentElement
    const { rerender } = render(
      <>
        <Dialog title="A" open />
        <Dialog title="B" open />
      </>,
    )
    expect(root.style.overflow).toBe('hidden')
    rerender(
      <>
        <Dialog title="A" open />
        <Dialog title="B" open={false} />
      </>,
    )
    expect(root.style.overflow).toBe('hidden')
    rerender(
      <>
        <Dialog title="A" open={false} />
        <Dialog title="B" open={false} />
      </>,
    )
    expect(root.style.overflow).toBe('')
  })

  it('restores focus to the trigger after closing', async () => {
    render(<Controlled />)
    const trigger = screen.getByRole('button', { name: '開く' })
    await userEvent.click(trigger)
    expect(dialogEl().open).toBe(true)
    const close = screen.getByRole('button', { name: '閉じる' })
    close.focus()
    await userEvent.click(close)
    await flush()
    expect(trigger).toHaveFocus()
  })

  it('restores focus when an open dialog is unmounted', async () => {
    function Conditional() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            開く
          </button>
          {open ? (
            <Dialog title="a" open>
              <button type="button" onClick={() => setOpen(false)}>
                消す
              </button>
            </Dialog>
          ) : null}
        </>
      )
    }
    render(<Conditional />)
    const trigger = screen.getByRole('button', { name: '開く' })
    await userEvent.click(trigger)
    const remove = screen.getByRole('button', { name: '消す' })
    remove.focus()
    await userEvent.click(remove)
    await flush()
    expect(trigger).toHaveFocus()
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('focuses the element marked data-autofocus when opened', () => {
    render(
      <Dialog title="a" defaultOpen footer={<button type="button">削除</button>}>
        <input aria-label="メール" data-autofocus />
      </Dialog>,
    )
    expect(screen.getByRole('textbox', { name: 'メール' })).toHaveFocus()
  })
})

describe('Dialog styling and refs', () => {
  it('applies size, classNames and className', () => {
    render(
      <Dialog title="a" size="lg" className="mine" classNames={{ panel: 'my-panel', footer: 'my-footer' }} footer="F" />,
    )
    const dialog = dialogEl()
    expect(dialog).toHaveClass('mine')
    expect(dialog).toHaveAttribute('data-size', 'lg')
    expect(dialog.className).toContain('42rem')
    expect(dialog.querySelector('[data-part="panel"]')).toHaveClass('my-panel')
    expect(dialog.querySelector('[data-part="footer"]')).toHaveClass('my-footer')
  })

  it('forwards ref to the native dialog element', () => {
    const ref = createRef<HTMLDialogElement>()
    render(<Dialog title="a" ref={ref} />)
    expect(ref.current).toBeInstanceOf(HTMLDialogElement)
  })

  it('has no axe violations when open', async () => {
    const { container } = render(
      <Dialog title="設定を保存しますか？" defaultOpen footer={<button type="button">保存</button>}>
        変更内容は反映されます。
      </Dialog>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
