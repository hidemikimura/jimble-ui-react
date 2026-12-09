import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { topModal } from '../../internal/modal-stack'
import { Command, type CommandItem } from './Command'
import { CommandPalette, type CommandPaletteProps } from './CommandPalette'
import { isApplePlatform } from './hotkey'

const COMMANDS = (
  <>
    <Command value="orders" group="ページ" keywords="ちゅうもん" icon={<span data-testid="icon-orders" />}>
      注文の一覧
    </Command>
    <Command value="customers" group="ページ" keywords="こきゃく">
      顧客の一覧
    </Command>
    <Command value="new-order" group="操作" shortcut="⌘N">
      注文を登録
    </Command>
    <Command value="export" group="操作" disabled>
      CSV に書き出す
    </Command>
  </>
)

function Palette(props: Partial<CommandPaletteProps> & { initial?: boolean }) {
  const { initial = false, onOpenChange, children = COMMANDS, ...rest } = props
  const [open, setOpen] = useState(initial)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        開く
      </button>
      <CommandPalette
        {...rest}
        open={open}
        onOpenChange={(next, reason) => {
          setOpen(next)
          onOpenChange?.(next, reason)
        }}
      >
        {children}
      </CommandPalette>
    </>
  )
}

const dialogEl = () => document.querySelector('dialog') as HTMLDialogElement
const input = () => screen.getByRole('combobox')
const options = () => screen.queryAllByRole('option')
const labels = () =>
  options().map((o) =>
    [...o.childNodes]
      .filter((n) => n.nodeName !== 'KBD')
      .map((n) => n.textContent)
      .join('')
      .trim()
      .split(/\s/)[0],
  )
const activeOption = () => document.getElementById(input().getAttribute('aria-activedescendant') ?? '')
const flush = () => act(() => new Promise<void>((r) => setTimeout(r, 0)))
const cancel = () =>
  act(() => {
    dialogEl().dispatchEvent(new Event('cancel', { cancelable: true }))
  })

async function openPalette(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: '開く' }))
}

afterEach(() => {
  document.documentElement.removeAttribute('style')
  vi.useRealTimers()
})

describe('CommandPalette open/close', () => {
  it('opens as a modal dialog, focuses the input and is named "コマンド" by default', async () => {
    const user = userEvent.setup()
    render(<Palette />)
    expect(dialogEl().open).toBe(false)
    await openPalette(user)
    expect(dialogEl().open).toBe(true)
    expect(dialogEl()).toHaveAttribute('aria-label', 'コマンド')
    expect(dialogEl()).toHaveAttribute('data-jimble', 'command-palette')
    expect(topModal()).toBe(dialogEl())
    expect(document.activeElement).toBe(input())
    expect(document.documentElement.style.overflow).toBe('hidden')
  })

  it('exposes a combobox controlling a listbox with labelled groups', async () => {
    const user = userEvent.setup()
    render(<Palette />)
    await openPalette(user)
    expect(input()).toHaveAttribute('aria-expanded', 'true')
    const list = document.getElementById(input().getAttribute('aria-controls')!)!
    expect(list).toHaveAttribute('role', 'listbox')
    expect(screen.getAllByRole('group').map((g) => g.getAttribute('aria-labelledby'))).toHaveLength(2)
    expect(screen.getByRole('group', { name: 'ページ' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '操作' })).toBeInTheDocument()
    expect(labels()).toEqual(['注文の一覧', '顧客の一覧', '注文を登録', 'CSV'])
    expect(screen.getByTestId('icon-orders')).toBeInTheDocument()
    expect(document.querySelector('[data-part="shortcut"]')).toHaveTextContent('⌘N')
  })

  it('closes on Escape (cancel), restores focus to the opener and reports reason escape', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const onOpenChange = vi.fn()
    render(<Palette onClose={onClose} onOpenChange={onOpenChange} />)
    await openPalette(user)
    cancel()
    await flush()
    expect(dialogEl().open).toBe(false)
    expect(onOpenChange).toHaveBeenCalledWith(false, 'escape')
    expect(onClose).toHaveBeenCalledWith('escape')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: '開く' }))
    expect(topModal()).toBeUndefined()
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('does not close on Escape while composing with an IME', async () => {
    const user = userEvent.setup()
    render(<Palette />)
    await openPalette(user)
    fireEvent.compositionStart(input())
    cancel()
    expect(dialogEl().open).toBe(true)
    fireEvent.compositionEnd(input())
    await flush()
    cancel()
    expect(dialogEl().open).toBe(false)
  })

  it('closes on a backdrop click', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<Palette onClose={onClose} />)
    await openPalette(user)
    fireEvent.pointerDown(dialogEl())
    fireEvent.click(dialogEl())
    expect(onClose).toHaveBeenCalledWith('backdrop')
  })

  it('clears the query every time it opens', async () => {
    const user = userEvent.setup()
    render(<Palette />)
    await openPalette(user)
    await user.type(input(), '顧客')
    expect(options()).toHaveLength(1)
    cancel()
    await openPalette(user)
    expect(input()).toHaveValue('')
    expect(options()).toHaveLength(4)
  })

  it('supports uncontrolled defaultOpen, className, classNames and ref', () => {
    const ref = createRef<HTMLDialogElement>()
    render(
      <CommandPalette defaultOpen ref={ref} className="extra" classNames={{ panel: 'panel-x' }} label="探す">
        {COMMANDS}
      </CommandPalette>,
    )
    expect(ref.current).toBe(dialogEl())
    expect(ref.current).toHaveClass('jimble', 'extra')
    expect(ref.current!.open).toBe(true)
    expect(ref.current).toHaveAttribute('aria-label', '探す')
    expect(ref.current!.querySelector('[data-part="panel"]')).toHaveClass('panel-x')
  })
})

describe('CommandPalette filtering and selection', () => {
  it('filters with Japanese folding (reading keywords, kana) and puts prefix matches first', async () => {
    const user = userEvent.setup()
    render(<Palette />)
    await openPalette(user)
    await user.type(input(), 'コキャク') // カタカナでも、読み（ひらがな）と一致
    expect(labels()).toEqual(['顧客の一覧'])
    await user.clear(input())
    await user.type(input(), '注文')
    expect(labels()).toEqual(['注文の一覧', '注文を登録'])
    await user.clear(input())
    await user.type(input(), '一覧')
    expect(labels()).toEqual(['注文の一覧', '顧客の一覧'])
    await user.clear(input())
    await user.type(input(), 'ｃｓｖ') // 全角・大文字小文字を区別しない
    expect(labels()).toEqual(['CSV'])
  })

  it('shows the empty message without a listbox when nothing matches and announces it', async () => {
    const user = userEvent.setup()
    render(<Palette />)
    await openPalette(user)
    await user.type(input(), 'ぜったいにない')
    expect(options()).toHaveLength(0)
    expect(document.querySelector('[data-part="empty"]')).toHaveTextContent('一致するものがありません')
    expect(input()).not.toHaveAttribute('aria-controls')
    expect(screen.getByRole('status')).toHaveTextContent('一致するものがありません')
  })

  it('announces the number of results after typing', async () => {
    const user = userEvent.setup()
    render(<Palette />)
    await openPalette(user)
    await user.type(input(), '注文')
    expect(screen.getByRole('status')).toHaveTextContent('2 件あります')
  })

  it('moves the active option with arrows, skipping disabled and wrapping around', async () => {
    const user = userEvent.setup()
    render(<Palette />)
    await openPalette(user)
    expect(activeOption()).toHaveTextContent('注文の一覧')
    await user.keyboard('{ArrowDown}')
    expect(activeOption()).toHaveTextContent('顧客の一覧')
    expect(activeOption()).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(activeOption()).toHaveTextContent('注文の一覧')
    await user.keyboard('{ArrowUp}')
    expect(activeOption()).toHaveTextContent('注文を登録')
  })

  it('runs the active command with Enter, calling per-command onSelect first, then closes', async () => {
    const user = userEvent.setup()
    const calls: string[] = []
    const onClose = vi.fn()
    render(
      <Palette onSelect={(value) => calls.push(`palette:${value}`)} onClose={onClose}>
        <Command value="a" onSelect={(value) => calls.push(`command:${value}`)}>
          あ
        </Command>
        <Command value="b">い</Command>
      </Palette>,
    )
    await openPalette(user)
    await user.keyboard('{Enter}')
    expect(calls).toEqual(['command:a', 'palette:a'])
    expect(dialogEl().open).toBe(false)
    expect(onClose).toHaveBeenCalledWith('select')
  })

  it('ignores Enter and arrows while composing with an IME', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<Palette onSelect={onSelect} />)
    await openPalette(user)
    fireEvent.keyDown(input(), { key: 'ArrowDown', isComposing: true })
    fireEvent.keyDown(input(), { key: 'Enter', keyCode: 229 })
    expect(activeOption()).toHaveTextContent('注文の一覧')
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('runs on click and stays open when preventDefault is called', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn((_: string, details: { preventDefault(): void }) => details.preventDefault())
    render(<Palette onSelect={onSelect} />)
    await openPalette(user)
    await user.click(options()[2]!)
    expect(onSelect).toHaveBeenCalledWith('new-order', expect.objectContaining({ item: expect.objectContaining({ label: '注文を登録' }) }))
    expect(dialogEl().open).toBe(true)
  })

  it('does not run a disabled command', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<Palette onSelect={onSelect} />)
    await openPalette(user)
    fireEvent.click(options()[3]!)
    expect(onSelect).not.toHaveBeenCalled()
    expect(options()[3]).toHaveAttribute('aria-disabled', 'true')
  })

  it('lists commands from the commands prop after the children (ungrouped first)', async () => {
    const user = userEvent.setup()
    const commands: CommandItem[] = [{ value: 'help', label: 'ヘルプを開く', shortcut: '?' }]
    render(<Palette commands={commands} />)
    await openPalette(user)
    expect(labels()).toEqual(['ヘルプを開く', '注文の一覧', '顧客の一覧', '注文を登録', 'CSV'])
  })

  it('navigates to href after closing, via onNavigate when given', async () => {
    const user = userEvent.setup()
    const onNavigate = vi.fn()
    render(<Palette onNavigate={onNavigate} commands={[{ value: 's', label: '設定', href: '/settings' }]} children={null} />)
    await openPalette(user)
    await user.keyboard('{Enter}')
    expect(onNavigate).toHaveBeenCalledWith('/settings')
    await flush()
    expect(document.activeElement).not.toBe(screen.getByRole('button', { name: '開く' }))
  })
})

describe('CommandPalette load', () => {
  it('loads with an empty query on open, debounces typing and aborts stale searches', async () => {
    const calls: string[] = []
    const aborted: string[] = []
    const load = async (q: string, signal: AbortSignal) => {
      calls.push(q)
      signal.addEventListener('abort', () => aborted.push(q))
      await new Promise((r) => setTimeout(r, 20))
      return [{ value: `r-${q}`, label: `結果 ${q || '最近'}` }]
    }
    render(<Palette load={load} loadDelay={30} children={null} initial />)
    expect(document.querySelector('[data-part="empty"]')).toHaveTextContent('読み込み中')
    await act(() => new Promise((r) => setTimeout(r, 60)))
    expect(labels()).toEqual(['結果'])
    fireEvent.change(input(), { target: { value: 'あ' } })
    fireEvent.change(input(), { target: { value: 'あい' } })
    await act(() => new Promise((r) => setTimeout(r, 120)))
    expect(calls).toEqual(['', 'あい'])
    expect(options()[0]).toHaveTextContent('結果 あい')
  })

  it('shows an error and calls onLoadError when load fails', async () => {
    const onLoadError = vi.fn()
    const load = async () => {
      throw new Error('500')
    }
    render(<Palette load={load} onLoadError={onLoadError} children={null} initial />)
    await act(() => new Promise((r) => setTimeout(r, 20)))
    expect(onLoadError).toHaveBeenCalledWith(expect.any(Error))
    expect(document.querySelector('[data-part="empty"]')).toHaveTextContent('読み込めませんでした')
  })
})

describe('CommandPalette hotkey', () => {
  const mod = () => (isApplePlatform() ? { metaKey: true } : { ctrlKey: true })
  const press = (init: KeyboardEventInit, target: EventTarget = document.body) =>
    act(() => {
      target.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, composed: true, cancelable: true, ...init }))
    })

  it('does not respond to shortcuts by default', () => {
    render(<Palette />)
    press({ key: 'k', ctrlKey: true })
    press({ key: 'k', metaKey: true })
    expect(dialogEl().open).toBe(false)
  })

  it('toggles with hotkey="mod+k" anywhere but not inside other text fields', () => {
    const onOpenChange = vi.fn()
    render(
      <>
        <input aria-label="ほかの入力欄" />
        <Palette hotkey="mod+k" onOpenChange={onOpenChange} />
      </>,
    )
    press({ key: 'k', ...mod() })
    expect(dialogEl().open).toBe(true)
    expect(onOpenChange).toHaveBeenLastCalledWith(true, 'hotkey')
    press({ key: 'k', ...mod() }, input()) // パレットの入力欄の中なら閉じる
    expect(dialogEl().open).toBe(false)
    expect(onOpenChange).toHaveBeenLastCalledWith(false, 'hotkey')
    press({ key: 'k', ...mod() }, screen.getByRole('textbox', { name: 'ほかの入力欄' }))
    expect(dialogEl().open).toBe(false)
  })
})

describe('CommandPalette accessibility', () => {
  it('has no axe violations when open and when filtered', async () => {
    const user = userEvent.setup()
    const { container } = render(<Palette />)
    await openPalette(user)
    expect(await axe(container)).toHaveNoViolations()
    await user.type(input(), '注文')
    expect(await axe(container)).toHaveNoViolations()
  })
})
