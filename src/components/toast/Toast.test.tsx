import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { setLocale } from '../../i18n'
import { Dialog } from '../dialog/Dialog'
import { toast } from './toast'
import { Toaster } from './Toaster'

const region = () => document.querySelector('[data-jimble="toast-region"]') as HTMLElement
const base = () => region().querySelector('[data-part="base"]') as HTMLElement
const toastEl = (text: string) => screen.getByText(text).closest('[data-part="toast"]') as HTMLElement
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const show = (fn: () => unknown) => act(() => void fn())

// jsdom の UA スタイルは :popover-open を解釈できず、表示中の popover も display: none と計算する。
// 支援技術から見えない扱いになって role で探せないので、テストの間だけ表示させる
const popoverStyle = document.createElement('style')
popoverStyle.textContent = '[popover] { display: flex !important; }'
beforeAll(() => {
  document.head.append(popoverStyle)
})
afterAll(() => {
  popoverStyle.remove()
})
beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  act(() => toast.dismissAll())
  vi.useRealTimers()
  setLocale({ $locale: 'ja' })
})

describe('Toaster region', () => {
  it('portals a region with polite and assertive live regions into body and shows it as a popover', () => {
    render(<Toaster />)
    expect(region().parentElement).toBe(document.body)
    expect(region()).toHaveClass('jimble')
    expect(base()).toHaveAttribute('popover', 'manual')
    expect(base().matches(':popover-open')).toBe(true)
    expect(within(region()).getByRole('status')).toHaveAttribute('aria-live', 'polite')
    expect(within(region()).getByRole('alert')).toBeInTheDocument()
  })

  it('routes info/success to polite and warning/danger to assertive', () => {
    render(<Toaster />)
    show(() => {
      toast('お知らせ')
      toast.success('保存しました')
      toast.warning('残りわずか')
      toast.danger('失敗しました')
    })
    const polite = within(region()).getByRole('status')
    const assertive = within(region()).getByRole('alert')
    expect(polite).toHaveTextContent('お知らせ')
    expect(polite).toHaveTextContent('保存しました')
    expect(assertive).toHaveTextContent('残りわずか')
    expect(assertive).toHaveTextContent('失敗しました')
    // 種別名を視覚的に隠したテキストで補う
    expect(toastEl('失敗しました')).toHaveTextContent('エラー')
    expect(toastEl('保存しました')).toHaveAttribute('data-variant', 'success')
  })

  it('queues multiple toasts in order and renders title', () => {
    render(<Toaster />)
    show(() => {
      toast({ message: '一件目', duration: 0 })
      toast.success('二件目', { title: '保存' })
    })
    const items = region().querySelectorAll('[data-part="toast"]')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('一件目')
    expect(within(toastEl('二件目')).getByText('保存')).toHaveAttribute('data-part', 'title')
  })

  it('applies placement, className and classNames', () => {
    render(<Toaster placement="top-start" className="mine" classNames={{ toast: 'my-toast' }} />)
    show(() => toast('x'))
    expect(base()).toHaveAttribute('data-placement', 'top-start')
    expect(base()).toHaveClass('mine')
    expect(base().className).toContain('jb:top-0')
    expect(toastEl('x')).toHaveClass('my-toast')
  })
})

describe('toast() timing', () => {
  it('auto-dismisses after duration and calls onDismiss', () => {
    const onDismiss = vi.fn()
    render(<Toaster />)
    show(() => toast({ message: 'x', duration: 1000, onDismiss }))
    advance(900)
    expect(screen.getByText('x')).toBeInTheDocument()
    advance(200)
    expect(screen.queryByText('x')).toBeNull()
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('uses default durations per variant (info 5s, warning 8s, danger never)', () => {
    render(<Toaster />)
    show(() => {
      toast('info')
      toast.warning('warning')
      toast.danger('danger')
    })
    advance(5100)
    expect(screen.queryByText('info')).toBeNull()
    expect(screen.getByText('warning')).toBeInTheDocument()
    advance(3000)
    expect(screen.queryByText('warning')).toBeNull()
    advance(60_000)
    expect(screen.getByText('danger')).toBeInTheDocument()
  })

  it('pauses while hovered and resumes with the remaining time', () => {
    render(<Toaster />)
    show(() => toast({ message: 'x', duration: 1000 }))
    advance(300)
    fireEvent.pointerEnter(toastEl('x'))
    advance(5000)
    expect(screen.getByText('x')).toBeInTheDocument()
    fireEvent.pointerLeave(toastEl('x'))
    advance(600)
    expect(screen.getByText('x')).toBeInTheDocument()
    advance(200)
    expect(screen.queryByText('x')).toBeNull()
  })

  it('pauses while focus is inside the toast', () => {
    render(<Toaster />)
    show(() => toast({ message: 'x', duration: 1000 }))
    const close = within(toastEl('x')).getByRole('button', { name: '通知を閉じる' })
    act(() => close.focus())
    advance(5000)
    expect(screen.getByText('x')).toBeInTheDocument()
    act(() => close.blur())
    advance(1100)
    expect(screen.queryByText('x')).toBeNull()
  })

  it('does not auto-dismiss toasts with an action; the action runs and dismisses', () => {
    const onClick = vi.fn()
    render(<Toaster />)
    show(() => toast({ message: '削除しました', action: { label: '元に戻す', onClick } }))
    advance(60_000)
    fireEvent.click(screen.getByRole('button', { name: '元に戻す' }))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('削除しました')).toBeNull()
  })
})

describe('toast() dismissal', () => {
  it('dismisses by the close button and by handle.dismiss()', () => {
    render(<Toaster />)
    let b: ReturnType<typeof toast> | undefined
    show(() => {
      toast({ message: 'a', duration: 0 })
      b = toast({ message: 'b', duration: 0 })
    })
    fireEvent.click(within(toastEl('a')).getByRole('button', { name: '通知を閉じる' }))
    expect(screen.queryByText('a')).toBeNull()
    act(() => b!.dismiss())
    expect(screen.queryByText('b')).toBeNull()
  })

  it('omits the close button when dismissible is false', () => {
    render(<Toaster />)
    show(() => toast({ message: 'x', duration: 0, dismissible: false }))
    expect(within(toastEl('x')).queryByRole('button')).toBeNull()
  })

  it('follows the dictionary for the close button label', () => {
    render(<Toaster />)
    show(() => toast({ message: 'x', duration: 0 }))
    act(() => setLocale({ $locale: 'en', 'toast.dismiss': 'Dismiss notification' }))
    expect(within(toastEl('x')).getByRole('button', { name: 'Dismiss notification' })).toBeInTheDocument()
  })

  it('warns in dev when no Toaster is mounted', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    toast('x')
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('Toaster'))
    spy.mockRestore()
  })
})

describe('Toaster and modal dialogs (R4)', () => {
  it('moves the region into the open modal dialog and back to body on close', () => {
    const { rerender } = render(
      <>
        <Toaster />
        <Dialog title="確認" open={false} />
      </>,
    )
    show(() => toast({ message: '先に出した通知', duration: 0 }))
    expect(region().parentElement).toBe(document.body)
    rerender(
      <>
        <Toaster />
        <Dialog title="確認" open />
      </>,
    )
    const dialog = document.querySelector('dialog')!
    expect(region().parentElement).toBe(dialog)
    expect(base().matches(':popover-open')).toBe(true)
    show(() => toast({ message: 'ダイアログ内の通知', duration: 0 }))
    expect(dialog).toContainElement(screen.getByText('ダイアログ内の通知'))
    // ダイアログの中の通知を押しても、ダイアログは閉じない
    fireEvent.click(within(toastEl('ダイアログ内の通知')).getByRole('button', { name: '通知を閉じる' }))
    expect(screen.queryByText('ダイアログ内の通知')).toBeNull()
    expect(dialog.open).toBe(true)
    rerender(
      <>
        <Toaster />
        <Dialog title="確認" open={false} />
      </>,
    )
    expect(region().parentElement).toBe(document.body)
    expect(base().matches(':popover-open')).toBe(true)
    expect(screen.getByText('先に出した通知')).toBeInTheDocument()
  })

  it('enters a modal that was already open when the Toaster mounts, and follows the top-most modal', () => {
    const { rerender } = render(
      <>
        <Dialog title="A" open />
        <Dialog title="B" open={false} />
        <Toaster />
      </>,
    )
    const [a, b] = [...document.querySelectorAll('dialog')]
    expect(region().parentElement).toBe(a)
    rerender(
      <>
        <Dialog title="A" open />
        <Dialog title="B" open />
        <Toaster />
      </>,
    )
    expect(region().parentElement).toBe(b)
    rerender(
      <>
        <Dialog title="A" open />
        <Dialog title="B" open={false} />
        <Toaster />
      </>,
    )
    expect(region().parentElement).toBe(a)
  })

  it('returns to body when an open dialog containing the region unmounts', () => {
    const { rerender } = render(
      <>
        <Toaster />
        <Dialog title="A" open />
      </>,
    )
    show(() => toast({ message: '残る通知', duration: 0 }))
    rerender(<Toaster />)
    expect(region().parentElement).toBe(document.body)
    expect(screen.getByText('残る通知')).toBeInTheDocument()
  })
})

describe('Toaster accessibility', () => {
  it('has no axe violations with toasts shown', async () => {
    vi.useRealTimers()
    render(<Toaster />)
    show(() => {
      toast({ message: '保存しました', variant: 'success', title: '完了' })
      toast({ message: '削除できません', variant: 'danger', action: { label: '詳細' } })
    })
    expect(await axe(region())).toHaveNoViolations()
  })
})
