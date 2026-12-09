import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Button } from '../button'
import { DropdownMenu, MenuItem, MenuSeparator, type DropdownMenuProps } from '.'

function Basic(props: Partial<DropdownMenuProps>) {
  return (
    <DropdownMenu trigger={<Button>操作</Button>} {...props}>
      <MenuItem value="edit">編集</MenuItem>
      <MenuItem value="copy">複製</MenuItem>
      <MenuItem value="archive" disabled>
        アーカイブ
      </MenuItem>
      <MenuSeparator />
      <MenuItem value="delete" variant="danger">
        削除
      </MenuItem>
    </DropdownMenu>
  )
}

function setup(props: Partial<DropdownMenuProps> = {}) {
  const user = userEvent.setup()
  const utils = render(
    <>
      <Basic {...props} />
      <button type="button">次</button>
    </>,
  )
  const trigger = screen.getByRole('button', { name: '操作' })
  const menu = utils.container.querySelector<HTMLElement>('[role="menu"]')!
  const items = () => [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')]
  const item = (name: string) => items().find((el) => el.textContent?.trim() === name)!
  const isOpen = () => menu.matches(':popover-open')
  return { ...utils, user, trigger, menu, items, item, isOpen, after: screen.getByRole('button', { name: '次' }) }
}

/** 先頭文字検索の入力の記憶（600ms）が消えるのを待つ */
const waitForTypeaheadReset = () => new Promise((resolve) => setTimeout(resolve, 650))

afterEach(() => {
  vi.useRealTimers()
})

describe('DropdownMenu: open and close', () => {
  it('opens on click, focuses the first item and wires aria on the trigger', async () => {
    const { user, trigger, menu, isOpen, item } = setup()
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute('aria-controls', menu.id)
    await user.click(trigger)
    expect(isOpen()).toBe(true)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(item('編集')).toHaveFocus()
  })

  it('closes when the trigger is pressed again (does not reopen)', async () => {
    const onClose = vi.fn()
    const { user, trigger, isOpen } = setup({ onClose })
    await user.click(trigger)
    await user.click(trigger)
    expect(isOpen()).toBe(false)
    expect(trigger).toHaveFocus()
    expect(onClose).toHaveBeenCalledWith('trigger')
  })

  it('closes on outside click with reason outside', async () => {
    const onClose = vi.fn()
    const onOpenChange = vi.fn()
    const { user, trigger, isOpen, after } = setup({ onClose, onOpenChange })
    await user.click(trigger)
    await user.click(after)
    expect(isOpen()).toBe(false)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledWith('outside')
  })

  it('opens with ArrowDown on the first and ArrowUp on the last enabled item', async () => {
    const { user, trigger, item, isOpen } = setup()
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    expect(isOpen()).toBe(true)
    expect(item('編集')).toHaveFocus()
    await user.keyboard('{Escape}')
    await user.keyboard('{ArrowUp}')
    expect(item('削除')).toHaveFocus()
  })

  it('opens with Enter on the trigger', async () => {
    const { user, trigger, item } = setup()
    trigger.focus()
    await user.keyboard('{Enter}')
    expect(item('編集')).toHaveFocus()
  })

  it('names the menu by the trigger, or by label', () => {
    const a = setup()
    expect(a.menu).toHaveAttribute('aria-labelledby', a.trigger.id)
    a.unmount()
    const b = setup({ label: 'メニュー' })
    expect(b.menu).toHaveAttribute('aria-label', 'メニュー')
    expect(b.menu).not.toHaveAttribute('aria-labelledby')
  })

  it('keeps an id already set on the trigger', () => {
    render(
      <DropdownMenu trigger={<Button id="my-trigger">操作</Button>}>
        <MenuItem>A</MenuItem>
      </DropdownMenu>,
    )
    expect(screen.getByRole('button')).toHaveAttribute('id', 'my-trigger')
  })

  it('supports controlled open', async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen((v) => !v)}>
            外から切り替え
          </button>
          <Basic open={open} onOpenChange={setOpen} />
        </>
      )
    }
    const { container } = render(<Controlled />)
    const menu = container.querySelector<HTMLElement>('[role="menu"]')!
    await user.click(screen.getByRole('button', { name: '外から切り替え' }))
    expect(menu.matches(':popover-open')).toBe(true)
    await user.keyboard('{Escape}')
    expect(menu.matches(':popover-open')).toBe(false)
    expect(screen.getByRole('button', { name: '操作' })).toHaveFocus()
  })

  it('reports api as the reason when the parent closes it', () => {
    const onClose = vi.fn()
    const { rerender } = render(<Basic open onClose={onClose} />)
    rerender(<Basic open={false} onClose={onClose} />)
    expect(onClose).toHaveBeenCalledWith('api')
  })

  it('opens initially with defaultOpen', () => {
    const { container } = render(<Basic defaultOpen />)
    expect(container.querySelector('[role="menu"]')!.matches(':popover-open')).toBe(true)
  })
})

describe('DropdownMenu: keyboard (APG menu)', () => {
  it('moves with arrows (skipping disabled, wrapping) and Home / End', async () => {
    const { user, trigger, item } = setup()
    await user.click(trigger)
    await user.keyboard('{ArrowDown}')
    expect(item('複製')).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(item('削除')).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(item('編集')).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(item('削除')).toHaveFocus()
    await user.keyboard('{Home}')
    expect(item('編集')).toHaveFocus()
    await user.keyboard('{End}')
    expect(item('削除')).toHaveFocus()
  })

  it('uses roving tabindex among items', async () => {
    const { user, trigger, item } = setup()
    await user.click(trigger)
    expect(item('編集')).toHaveAttribute('tabindex', '0')
    await user.keyboard('{ArrowDown}')
    expect(item('編集')).toHaveAttribute('tabindex', '-1')
    expect(item('複製')).toHaveAttribute('tabindex', '0')
  })

  it('moves by typeahead (Latin and Japanese), skipping disabled items', async () => {
    const user = userEvent.setup()
    render(
      <DropdownMenu trigger={<Button>操作</Button>}>
        <MenuItem>Apple</MenuItem>
        <MenuItem disabled>Banana</MenuItem>
        <MenuItem>Blueberry</MenuItem>
        <MenuItem>さくら</MenuItem>
      </DropdownMenu>,
    )
    await user.click(screen.getByRole('button'))
    await user.keyboard('b')
    expect(screen.getByRole('menuitem', { name: 'Blueberry' })).toHaveFocus()
    await waitForTypeaheadReset()
    fireEvent.keyDown(document.activeElement!, { key: 'さ' })
    expect(screen.getByRole('menuitem', { name: 'さくら' })).toHaveFocus()
  })

  it('does not typeahead while composing with an IME', async () => {
    const user = userEvent.setup()
    render(
      <DropdownMenu trigger={<Button>操作</Button>}>
        <MenuItem>Apple</MenuItem>
        <MenuItem>Blueberry</MenuItem>
      </DropdownMenu>,
    )
    await user.click(screen.getByRole('button'))
    const first = screen.getByRole('menuitem', { name: 'Apple' })
    fireEvent.keyDown(first, { key: 'b', isComposing: true })
    expect(first).toHaveFocus()
    fireEvent.keyDown(first, { key: 'b', keyCode: 229 })
    expect(first).toHaveFocus()
  })

  it('activates with Enter / Space: calls onSelect, closes and returns focus', async () => {
    const onSelect = vi.fn()
    const onClose = vi.fn()
    const { user, trigger, isOpen } = setup({ onSelect, onClose })
    await user.click(trigger)
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onSelect).toHaveBeenCalledWith('copy', expect.objectContaining({ value: 'copy' }))
    expect(isOpen()).toBe(false)
    expect(trigger).toHaveFocus()
    expect(onClose).toHaveBeenCalledWith('action')
    await user.keyboard('{ArrowDown}')
    await user.keyboard(' ')
    expect(onSelect).toHaveBeenLastCalledWith('edit', expect.anything())
  })

  it('closes on Escape and restores focus to the trigger', async () => {
    const onClose = vi.fn()
    const { user, trigger, isOpen } = setup({ onClose })
    await user.click(trigger)
    await user.keyboard('{Escape}')
    expect(isOpen()).toBe(false)
    expect(trigger).toHaveFocus()
    expect(onClose).toHaveBeenCalledWith('escape')
  })

  it('closes synchronously on Tab and moves to the element after the trigger', async () => {
    const onClose = vi.fn()
    const { user, trigger, isOpen, after } = setup({ onClose })
    await user.click(trigger)
    await user.tab()
    expect(isOpen()).toBe(false)
    expect(after).toHaveFocus()
    expect(onClose).toHaveBeenCalledWith('tab')
  })
})

describe('DropdownMenu: items', () => {
  it('runs on click; disabled items do nothing', async () => {
    const onSelect = vi.fn()
    const { user, trigger, item, isOpen } = setup({ onSelect })
    await user.click(trigger)
    await user.click(item('アーカイブ'))
    expect(onSelect).not.toHaveBeenCalled()
    expect(isOpen()).toBe(true)
    await user.click(item('削除'))
    expect(onSelect).toHaveBeenCalledWith('delete', expect.anything())
    expect(isOpen()).toBe(false)
  })

  it('calls the item onSelect before the menu onSelect, and stays open on preventDefault', async () => {
    const calls: string[] = []
    const user = userEvent.setup()
    const { container } = render(
      <DropdownMenu trigger={<Button>操作</Button>} onSelect={(v) => calls.push(`menu:${v}`)}>
        <MenuItem
          value="keep"
          onSelect={(v, e) => {
            calls.push(`item:${v}`)
            e.preventDefault()
          }}
        >
          開いたまま
        </MenuItem>
      </DropdownMenu>,
    )
    await user.click(screen.getByRole('button'))
    await user.keyboard('{Enter}')
    expect(calls).toEqual(['item:keep', 'menu:keep'])
    expect(container.querySelector('[role="menu"]')!.matches(':popover-open')).toBe(true)
  })

  it('renders roles, disabled state, danger variant and separators', async () => {
    const { user, trigger, item, container } = setup()
    await user.click(trigger)
    expect(item('アーカイブ')).toHaveAttribute('aria-disabled', 'true')
    expect(item('削除')).toHaveAttribute('data-variant', 'danger')
    expect(item('削除').className).toContain('jb:text-fg-danger')
    expect(container.querySelector('[role="separator"]')).not.toBeNull()
    for (const el of [item('編集'), item('複製')]) expect(el).toHaveAttribute('tabindex')
  })

  it('renders href items as links and navigates via native click', async () => {
    const user = userEvent.setup()
    const clicks = vi.fn((e: MouseEvent) => e.preventDefault())
    const onSelect = vi.fn()
    render(
      <DropdownMenu trigger={<Button>アカウント</Button>} onSelect={onSelect}>
        <MenuItem href="https://example.com" target="_blank">
          外部
        </MenuItem>
        <MenuItem href="#settings" value="settings">
          設定
        </MenuItem>
      </DropdownMenu>,
    )
    await user.click(screen.getByRole('button'))
    document.addEventListener('click', clicks)
    const external = screen.getByRole('menuitem', { name: '外部' })
    expect(external.tagName).toBe('A')
    expect(external).toHaveAttribute('rel', 'noopener')
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onSelect).toHaveBeenCalledWith('settings', expect.anything())
    expect(clicks).toHaveBeenCalledTimes(1)
    expect((clicks.mock.calls[0]![0].target as HTMLElement).getAttribute('href')).toBe('#settings')
    document.removeEventListener('click', clicks)
  })

  it('applies className and classNames, and forwards refs', () => {
    const rootRef = createRef<HTMLSpanElement>()
    const itemRef = createRef<HTMLDivElement>()
    const { container } = render(
      <DropdownMenu
        ref={rootRef}
        className="extra"
        trigger={<Button>操作</Button>}
        classNames={{ anchor: 'a-x', menu: 'm-x', item: 'i-x' }}
      >
        <MenuItem ref={itemRef} className="own">
          A
        </MenuItem>
      </DropdownMenu>,
    )
    const root = container.firstElementChild as HTMLElement
    expect(rootRef.current).toBe(root)
    expect(root).toHaveAttribute('data-jimble', 'dropdown-menu')
    expect(root.className).toContain('jimble')
    expect(root.className).toContain('extra')
    expect(root.querySelector('[data-part="anchor"]')!.className).toContain('a-x')
    expect(root.querySelector('[data-part="menu"]')!.className).toContain('m-x')
    expect(itemRef.current?.className).toContain('i-x')
    expect(itemRef.current?.className).toContain('own')
  })

  it('uses a unique anchor name per instance and placement classes', () => {
    const { container } = render(
      <>
        <Basic />
        <Basic placement="top-end" />
      </>,
    )
    const [a, b] = [...container.querySelectorAll<HTMLElement>('[data-part="menu"]')]
    expect(a!.style.getPropertyValue('position-anchor') || a!.getAttribute('style')).toBeTruthy()
    expect(a!.getAttribute('style')).not.toBe(b!.getAttribute('style'))
    expect(b!.className).toContain('jb:[position-area:top_span-left]')
    expect(container.querySelectorAll('[data-jimble="dropdown-menu"]')[1]).toHaveAttribute('data-placement', 'top-end')
  })
})

function WithSubmenu(props: Partial<DropdownMenuProps>) {
  return (
    <>
      <DropdownMenu trigger={<Button>ファイル</Button>} {...props}>
        <MenuItem value="new">新規作成</MenuItem>
        <MenuItem
          submenu={
            <>
              <MenuItem value="mail">メールで送る</MenuItem>
              <MenuItem value="disabled" disabled>
                無効
              </MenuItem>
              <MenuItem value="link">リンクをコピー</MenuItem>
            </>
          }
        >
          共有
        </MenuItem>
        <MenuItem
          submenu={
            <>
              <MenuItem value="pdf">PDF</MenuItem>
              <MenuItem
                submenu={
                  <>
                    <MenuItem value="csv">CSV</MenuItem>
                    <MenuItem value="xlsx">Excel</MenuItem>
                  </>
                }
              >
                表計算
              </MenuItem>
            </>
          }
        >
          書き出し
        </MenuItem>
        <MenuItem disabled submenu={<MenuItem value="x">X</MenuItem>}>
          無効な親
        </MenuItem>
      </DropdownMenu>
      <button type="button">次</button>
    </>
  )
}

function setupSub(props: Partial<DropdownMenuProps> = {}) {
  const user = userEvent.setup()
  const utils = render(<WithSubmenu {...props} />)
  const trigger = screen.getByRole('button', { name: 'ファイル' })
  const item = (name: string) => screen.getByRole('menuitem', { name, hidden: true })
  const sub = (name: string) => item(name).querySelector<HTMLElement>(':scope > [data-part="submenu"]')!
  const menu = utils.container.querySelector<HTMLElement>('[data-part="menu"]')!
  return { ...utils, user, trigger, item, sub, menu }
}

describe('DropdownMenu: submenus', () => {
  it('marks parent items with aria-haspopup and aria-expanded that follows the state', async () => {
    const { user, trigger, item } = setupSub()
    await user.click(trigger)
    expect(item('共有')).toHaveAttribute('aria-haspopup', 'menu')
    expect(item('共有')).toHaveAttribute('aria-expanded', 'false')
    await user.keyboard('{ArrowDown}{ArrowRight}')
    expect(item('共有')).toHaveAttribute('aria-expanded', 'true')
    expect(item('共有')).toHaveAttribute('data-submenu-open')
  })

  it('opens with ArrowRight on the first enabled item and closes with ArrowLeft back to the parent', async () => {
    const { user, trigger, item, sub } = setupSub()
    await user.click(trigger)
    await user.keyboard('{ArrowDown}{ArrowRight}')
    expect(sub('共有').matches(':popover-open')).toBe(true)
    expect(item('メールで送る')).toHaveFocus()
    await user.keyboard('{ArrowLeft}')
    expect(sub('共有').matches(':popover-open')).toBe(false)
    expect(item('共有')).toHaveFocus()
  })

  it('opens with Enter / Space and does not call onSelect for the parent', async () => {
    const onSelect = vi.fn()
    const { user, trigger, item, sub } = setupSub({ onSelect })
    await user.click(trigger)
    await user.keyboard('{ArrowDown}{Enter}')
    expect(sub('共有').matches(':popover-open')).toBe(true)
    expect(item('メールで送る')).toHaveFocus()
    await user.keyboard('{ArrowLeft}{ArrowDown} ')
    expect(sub('書き出し').matches(':popover-open')).toBe(true)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('moves only within the submenu (skipping disabled, wrapping)', async () => {
    const { user, trigger, item } = setupSub()
    await user.click(trigger)
    await user.keyboard('{ArrowDown}{ArrowRight}{ArrowDown}')
    expect(item('リンクをコピー')).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(item('メールで送る')).toHaveFocus()
  })

  it('selecting a submenu item calls onSelect, closes everything and returns to the trigger', async () => {
    const onSelect = vi.fn()
    const { user, trigger, sub, menu } = setupSub({ onSelect })
    await user.click(trigger)
    await user.keyboard('{ArrowDown}{ArrowRight}{Enter}')
    expect(onSelect).toHaveBeenCalledWith('mail', expect.anything())
    expect(menu.matches(':popover-open')).toBe(false)
    expect(sub('共有').matches(':popover-open')).toBe(false)
    expect(trigger).toHaveFocus()
  })

  it('opens nested submenus', async () => {
    const onSelect = vi.fn()
    const { user, trigger, item } = setupSub({ onSelect })
    await user.click(trigger)
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowRight}{ArrowDown}{ArrowRight}')
    expect(item('CSV')).toHaveFocus()
    await user.keyboard('{ArrowDown}{Enter}')
    expect(onSelect).toHaveBeenCalledWith('xlsx', expect.anything())
  })

  it('Escape closes only the submenu, then the menu', async () => {
    const { user, trigger, item, sub, menu } = setupSub()
    await user.click(trigger)
    await user.keyboard('{ArrowDown}{ArrowRight}{Escape}')
    expect(sub('共有').matches(':popover-open')).toBe(false)
    expect(menu.matches(':popover-open')).toBe(true)
    expect(item('共有')).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(menu.matches(':popover-open')).toBe(false)
    expect(trigger).toHaveFocus()
  })

  it('Tab inside a submenu closes everything and moves past the trigger', async () => {
    const { user, trigger, sub, menu } = setupSub()
    await user.click(trigger)
    await user.keyboard('{ArrowDown}{ArrowRight}')
    await user.tab()
    expect(menu.matches(':popover-open')).toBe(false)
    expect(sub('共有').matches(':popover-open')).toBe(false)
    expect(screen.getByRole('button', { name: '次' })).toHaveFocus()
  })

  it('opens on click, toggles closed on a second click, and selects by clicking a submenu item', async () => {
    const onSelect = vi.fn()
    const { user, trigger, item, sub } = setupSub({ onSelect })
    await user.click(trigger)
    await user.click(item('共有'))
    expect(sub('共有').matches(':popover-open')).toBe(true)
    await user.click(item('共有').querySelector('[data-part="label"]')!)
    expect(sub('共有').matches(':popover-open')).toBe(false)
    await user.click(item('共有'))
    await user.click(item('リンクをコピー'))
    expect(onSelect).toHaveBeenCalledWith('link', expect.anything())
  })

  it('opens on hover after a delay and closes when another item is hovered', () => {
    vi.useFakeTimers()
    const { trigger, item, sub } = setupSub()
    fireEvent.click(trigger)
    fireEvent.pointerMove(item('共有'))
    expect(item('共有')).toHaveFocus()
    act(() => vi.advanceTimersByTime(200))
    expect(sub('共有').matches(':popover-open')).toBe(true)
    fireEvent.pointerMove(item('書き出し'))
    act(() => vi.advanceTimersByTime(200))
    expect(sub('共有').matches(':popover-open')).toBe(false)
    expect(sub('書き出し').matches(':popover-open')).toBe(true)
  })

  it('outside click closes submenus too', async () => {
    const { user, trigger, sub, menu } = setupSub()
    await user.click(trigger)
    await user.keyboard('{ArrowDown}{ArrowRight}')
    await user.click(screen.getByRole('button', { name: '次' }))
    expect(menu.matches(':popover-open')).toBe(false)
    expect(sub('共有').matches(':popover-open')).toBe(false)
  })

  it('typeahead looks only at item labels, not at submenu contents', async () => {
    const { user, trigger, item } = setupSub()
    await user.click(trigger)
    fireEvent.keyDown(document.activeElement!, { key: 'メ' })
    expect(item('新規作成')).toHaveFocus()
    await waitForTypeaheadReset()
    fireEvent.keyDown(document.activeElement!, { key: '書' })
    expect(item('書き出し')).toHaveFocus()
    await user.keyboard('{Escape}')
  })

  it('does not open a disabled parent', async () => {
    const { user, trigger, item, sub } = setupSub()
    await user.click(trigger)
    await user.click(item('無効な親'))
    expect(sub('無効な親').matches(':popover-open')).toBe(false)
  })

  it('keeps the parent name stable (label only) when the submenu is open', async () => {
    const { user, trigger, item } = setupSub()
    await user.click(trigger)
    await user.keyboard('{ArrowDown}{ArrowRight}')
    expect(item('共有')).toHaveAccessibleName('共有')
  })
})

describe('DropdownMenu: accessibility (axe)', () => {
  it('has no violations closed and open', async () => {
    const { user, trigger, container } = setup()
    expect(await axe(container)).toHaveNoViolations()
    await user.click(trigger)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no violations with a submenu open', async () => {
    const { user, trigger, container } = setupSub()
    await user.click(trigger)
    await user.keyboard('{ArrowDown}{ArrowRight}')
    expect(await axe(container)).toHaveNoViolations()
  })
})
