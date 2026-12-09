import { act, createEvent, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { setLocale } from '../../i18n'
import en from '../../locales/en'
import { Field } from '../field'
import { DualListbox, type DualListboxItem, type DualListboxProps } from '.'

afterEach(() => {
  act(() => setLocale({ $locale: 'ja' }))
})

const TAGS: DualListboxItem[] = [
  { value: 'ga', label: 'GA タグ', keywords: 'じーえー' },
  { value: 'test', label: 'test' },
  { value: 'cv', label: 'AdConnect CV タグ' },
  { value: 'lp', label: 'all_lp' },
  { value: 'off', label: '停止中のタグ', disabled: true },
]
const GROUPED: DualListboxItem[] = [
  { value: 'a', label: 'GA タグ', group: 'header' },
  { value: 'b', label: 'test', group: 'body' },
  { value: 'c', label: '検証タグ', group: 'header' },
  { value: 'd', label: '共通' },
]

function setup(props: Partial<DualListboxProps> = {}) {
  const user = userEvent.setup()
  const utils = render(
    <form data-testid="form">
      <DualListbox name="tags" aria-label="タグ" options={TAGS} {...props} />
      <button type="reset">リセット</button>
    </form>,
  )
  const form = utils.getByTestId('form') as HTMLFormElement
  const root = form.querySelector<HTMLElement>('[data-jimble="dual-listbox"]')!
  const rows = (side: 'available' | 'selected') => [
    ...root.querySelectorAll<HTMLElement>(`[data-side="${side}"] [role="option"]`),
  ]
  const labels = (side: 'available' | 'selected') =>
    rows(side).map((r) => r.querySelector('span')!.textContent!.trim())
  const part = (name: string) => root.querySelector<HTMLButtonElement>(`[data-part="${name}"]`)!
  const search = (side: 'available' | 'selected') =>
    root.querySelector<HTMLInputElement>(`[data-side="${side}"] input`)!
  const data = () => new FormData(form).getAll('tags')
  const status = () => root.querySelector('[role="status"]')!.textContent
  return { ...utils, user, form, root, rows, labels, part, search, data, status }
}

describe('DualListbox: rendering and value', () => {
  it('shows unselected items on the left and selected ones on the right in added order, submitting each value', () => {
    const { labels, data } = setup({ defaultValue: ['cv', 'ga'] })
    expect(labels('available')).toEqual(['test', 'all_lp', '停止中のタグ'])
    expect(labels('selected')).toEqual(['AdConnect CV タグ', 'GA タグ'])
    expect(data()).toEqual(['cv', 'ga'])
  })

  it('uses default panel titles, accepts custom ones and follows the locale', () => {
    const { root, rerender } = setup({ availableLabel: '使えるタグ', selectedLabel: '設定中のタグ' })
    const titles = [...root.querySelectorAll('[data-part="panel-title"]')].map((t) => t.textContent)
    expect(titles).toEqual(['使えるタグ', '設定中のタグ'])
    rerender(<DualListbox aria-label="タグ" options={TAGS} />)
    expect(document.body.textContent).toContain('未選択項目')
    act(() => setLocale(en))
    expect(document.body.textContent).toContain('Available')
  })

  it('resets to defaultValue on form reset', async () => {
    const { user, rows, part, data } = setup({ defaultValue: ['ga'] })
    await user.click(rows('available')[0]!)
    await user.click(part('add'))
    expect(data()).toEqual(['ga', 'test'])
    await user.click(screen.getByRole('button', { name: 'リセット' }))
    await act(() => new Promise((r) => setTimeout(r, 10)))
    expect(data()).toEqual(['ga'])
  })

  it('supports controlled value with onValueChange', async () => {
    const onValueChange = vi.fn()
    function Controlled() {
      const [value, setValue] = useState<readonly string[]>(['test'])
      return (
        <DualListbox
          aria-label="タグ"
          options={TAGS}
          value={value}
          onValueChange={(v) => {
            onValueChange(v)
            setValue(v)
          }}
        />
      )
    }
    const user = userEvent.setup()
    const { container } = render(<Controlled />)
    const first = container.querySelector<HTMLElement>('[data-side="available"] [role="option"]')!
    await user.dblClick(first)
    expect(onValueChange).toHaveBeenLastCalledWith(['test', 'ga'])
    expect(container.querySelectorAll('[data-side="selected"] [role="option"]')).toHaveLength(2)
  })

  it('does not change when controlled value is not updated', async () => {
    const user = userEvent.setup()
    const { container } = render(<DualListbox aria-label="タグ" options={TAGS} value={[]} />)
    await user.dblClick(container.querySelector<HTMLElement>('[data-side="available"] [role="option"]')!)
    expect(container.querySelectorAll('[data-side="selected"] [role="option"]')).toHaveLength(0)
  })
})

describe('DualListbox: moving', () => {
  it('picks rows by click (toggle) and moves them with Add / Remove', async () => {
    const onValueChange = vi.fn()
    const { user, rows, labels, part, data } = setup({ onValueChange })
    expect(part('add')).toBeDisabled()
    await user.click(rows('available')[0]!)
    await user.click(rows('available')[1]!)
    expect(rows('available')[0]).toHaveAttribute('aria-selected', 'true')
    await user.click(rows('available')[1]!)
    expect(rows('available')[1]).toHaveAttribute('aria-selected', 'false')
    await user.click(part('add'))
    expect(labels('selected')).toEqual(['GA タグ'])
    expect(data()).toEqual(['ga'])
    expect(onValueChange).toHaveBeenCalledTimes(1)
    await user.click(rows('selected')[0]!)
    await user.click(part('remove'))
    expect(labels('selected')).toEqual([])
    expect(onValueChange).toHaveBeenCalledTimes(2)
  })

  it('selects a range with Shift+click and never picks disabled items', async () => {
    const { user, rows, labels, part } = setup()
    await user.click(rows('available')[0]!)
    fireEvent.click(rows('available')[3]!, { shiftKey: true })
    expect(rows('available').map((r) => r.getAttribute('aria-selected'))).toEqual([
      'true',
      'true',
      'true',
      'true',
      'false',
    ])
    await user.click(rows('available')[4]!)
    expect(rows('available')[4]).toHaveAttribute('aria-selected', 'false')
    expect(rows('available')[4]).toHaveAttribute('aria-disabled', 'true')
    await user.click(part('add'))
    expect(labels('selected')).toEqual(['GA タグ', 'test', 'AdConnect CV タグ', 'all_lp'])
    expect(labels('available')).toEqual(['停止中のタグ'])
  })

  it('moves a single item with the row +/- icon or double click', async () => {
    const { user, rows, labels } = setup()
    await user.click(rows('available')[1]!.querySelector<HTMLElement>('[data-part="move"]')!)
    expect(labels('selected')).toEqual(['test'])
    await user.dblClick(rows('available')[0]!)
    expect(labels('selected')).toEqual(['test', 'GA タグ'])
    await user.click(rows('selected')[0]!.querySelector<HTMLElement>('[data-part="move"]')!)
    expect(labels('selected')).toEqual(['GA タグ'])
  })

  it('moves everything (except disabled) with moveAll buttons', async () => {
    const { user, labels, part } = setup({ moveAll: true })
    await user.click(part('add-all'))
    expect(labels('selected')).toEqual(['GA タグ', 'test', 'AdConnect CV タグ', 'all_lp'])
    expect(labels('available')).toEqual(['停止中のタグ'])
    await user.click(part('remove-all'))
    expect(labels('selected')).toEqual([])
  })

  it('stops at maxItems and announces the limit', async () => {
    const { user, labels, part, rows, status } = setup({ maxItems: 2, moveAll: true })
    await user.click(part('add-all'))
    expect(labels('selected')).toEqual(['GA タグ', 'test'])
    expect(part('add-all')).toBeDisabled()
    expect(part('add')).toBeDisabled()
    await user.dblClick(rows('available')[0]!)
    expect(status()).toContain('最大 2 件')
  })

  it('keeps focus on the next row of the source list and announces the move', async () => {
    const { user, rows, part, status } = setup()
    await user.click(rows('available')[0]!)
    await user.click(part('add'))
    expect(document.activeElement).toBe(rows('available')[0])
    expect(status()).toContain('1 件を追加')
    await user.dblClick(rows('selected')[0]!)
    expect(status()).toContain('1 件を削除')
  })

  it('clears the announcement after a while', async () => {
    vi.useFakeTimers()
    try {
      const { rows, status } = setup()
      fireEvent.doubleClick(rows('available')[0]!)
      expect(status()).toContain('追加')
      act(() => void vi.advanceTimersByTime(3100))
      expect(status()).toBe('')
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('DualListbox: filtering', () => {
  it('filters each side (keywords, kana folding) and drops hidden rows from the pick', async () => {
    const { user, rows, labels, part, search, root } = setup()
    await user.click(rows('available')[0]!)
    await user.type(search('available'), 'test')
    expect(labels('available')).toEqual(['test'])
    expect(part('add')).toBeDisabled()
    await user.clear(search('available'))
    await user.type(search('available'), 'ジーエー')
    expect(labels('available')).toEqual(['GA タグ'])
    expect(rows('available')[0]).toHaveAttribute('aria-selected', 'false')
    await user.clear(search('available'))
    await user.type(search('available'), 'ｔｅｓｔ')
    expect(labels('available')).toEqual(['test'])
    await user.clear(search('available'))
    await user.type(search('available'), 'zzz')
    expect(root.querySelector('[data-side="available"] [data-part="empty"]')).toHaveTextContent(
      '一致する項目がありません',
    )
  })

  it('shows the empty text when a side has no items', () => {
    const { root } = setup()
    expect(root.querySelector('[data-side="selected"] [data-part="empty"]')).toHaveTextContent('項目がありません')
  })

  it('supports starts-with matching', async () => {
    const { user, labels, search } = setup({ match: 'starts-with' })
    await user.type(search('available'), 'lp')
    expect(labels('available')).toEqual([])
    await user.clear(search('available'))
    await user.type(search('available'), 'all')
    expect(labels('available')).toEqual(['all_lp'])
  })
})

describe('DualListbox: keyboard', () => {
  it('moves with arrows, picks with Space and moves with Enter (focused row when nothing picked)', async () => {
    const { user, rows, data } = setup()
    act(() => rows('available')[0]!.focus())
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(rows('available')[1])
    expect(rows('available')[1]).toHaveAttribute('tabindex', '0')
    await user.keyboard(' ')
    await user.keyboard('{ArrowDown}')
    await user.keyboard(' ')
    await user.keyboard('{Enter}')
    expect(data()).toEqual(['test', 'cv'])
    act(() => rows('available')[0]!.focus())
    await user.keyboard('{Enter}')
    expect(data()).toEqual(['test', 'cv', 'ga'])
  })

  it('extends the pick with Shift+arrows, picks all with Ctrl+A, and skips disabled rows with End', async () => {
    const { user, rows } = setup()
    act(() => rows('available')[0]!.focus())
    await user.keyboard('{Shift>}{ArrowDown}{ArrowDown}{/Shift}')
    expect(rows('available').map((r) => r.getAttribute('aria-selected'))).toEqual([
      'true',
      'true',
      'true',
      'false',
      'false',
    ])
    await user.keyboard('{Control>}a{/Control}')
    expect(rows('available').filter((r) => r.getAttribute('aria-selected') === 'true')).toHaveLength(4)
    await user.keyboard('{End}')
    expect(document.activeElement).toBe(rows('available')[3])
    await user.keyboard('{Home}')
    expect(document.activeElement).toBe(rows('available')[0])
  })

  it('moves focus from the search box to the list with ArrowDown and ignores Enter', async () => {
    const onSubmit = vi.fn((e: Event) => e.preventDefault())
    const { user, rows, search, form } = setup()
    form.addEventListener('submit', onSubmit)
    await user.click(search('available'))
    await user.keyboard('{Enter}')
    expect(onSubmit).not.toHaveBeenCalled()
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(rows('available')[0])
  })
})

describe('DualListbox: groups', () => {
  const grouped = (root: HTMLElement, side: string) =>
    [...root.querySelectorAll(`[data-side="${side}"] [data-part="group"]`)].map((g) => [
      g.querySelector('[data-part="group-label"]')!.textContent,
      [...g.querySelectorAll('[role="option"] > span:first-child')].map((o) => o.textContent),
    ])

  it('groups items under headings at their first position and arrows follow display order', async () => {
    const { user, root, rows, labels } = setup({ options: GROUPED })
    expect(grouped(root, 'available')).toEqual([
      ['header', ['GA タグ', '検証タグ']],
      ['body', ['test']],
    ])
    expect(labels('available')).toEqual(['GA タグ', '検証タグ', 'test', '共通'])
    act(() => rows('available')[1]!.focus())
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(rows('available')[2])
  })

  it('groups the selected side too and hides empty groups while filtering', async () => {
    const { user, root, search } = setup({ options: GROUPED, defaultValue: ['a', 'b', 'c'] })
    expect(grouped(root, 'selected')).toEqual([
      ['header', ['GA タグ', '検証タグ']],
      ['body', ['test']],
    ])
    await user.type(search('selected'), 'test')
    expect(grouped(root, 'selected')).toEqual([['body', ['test']]])
  })

  it('filters by group name only with searchGroup', async () => {
    const off = setup({ options: GROUPED })
    await off.user.type(off.search('available'), 'header')
    expect(off.labels('available')).toEqual([])
    off.unmount()
    const on = setup({ options: GROUPED, searchGroup: true })
    await on.user.type(on.search('available'), 'header')
    expect(on.labels('available')).toEqual(['GA タグ', '検証タグ'])
  })

  it('has no axe violations with groups', async () => {
    const { container } = setup({ options: GROUPED, defaultValue: ['a'] })
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('DualListbox: reorder', () => {
  it('keeps the selected side in chosen order with group tags, and has no reorder buttons unless reorderable', () => {
    const { root, rows, unmount } = setup({ options: GROUPED, reorderable: true, defaultValue: ['b', 'a', 'c'] })
    expect(root.querySelector('[data-side="selected"] [data-part="group"]')).toBeNull()
    expect(rows('selected').map((r) => r.textContent!.replace(/\s+/g, ''))).toEqual([
      'testbody',
      'GAタグheader',
      '検証タグheader',
    ])
    unmount()
    const off = setup({ defaultValue: ['ga', 'test'] })
    expect(off.root.querySelector('[data-part="move-up"]')).toBeNull()
  })

  it('moves picked items with up/down buttons, reporting order, onReorder and announcement', async () => {
    const onReorder = vi.fn()
    const { user, rows, part, data, status } = setup({
      reorderable: true,
      defaultValue: ['ga', 'test', 'cv', 'lp'],
      onReorder,
    })
    expect(part('move-up')).toBeDisabled()
    await user.click(rows('selected')[2]!)
    await user.click(part('move-up'))
    expect(data()).toEqual(['ga', 'cv', 'test', 'lp'])
    expect(onReorder).toHaveBeenLastCalledWith(['ga', 'cv', 'test', 'lp'])
    expect(status()).toContain('4 件中 2 番目')
    expect((document.activeElement as HTMLElement).dataset.value).toBe('cv')
    await user.click(part('move-down'))
    expect(data()).toEqual(['ga', 'test', 'cv', 'lp'])
    await user.click(rows('selected')[3]!)
    await user.click(part('move-down'))
    expect(data()).toEqual(['ga', 'test', 'cv', 'lp'])
    await user.click(part('move-up'))
    expect(data()).toEqual(['ga', 'cv', 'lp', 'test'])
  })

  it('moves the focused item with Alt+arrows only when reorderable', async () => {
    const { user, rows, data, unmount } = setup({ reorderable: true, defaultValue: ['ga', 'test', 'cv'] })
    act(() => rows('selected')[1]!.focus())
    await user.keyboard('{Alt>}{ArrowUp}{/Alt}')
    expect(data()).toEqual(['test', 'ga', 'cv'])
    expect((document.activeElement as HTMLElement).dataset.value).toBe('test')
    await user.keyboard('{Alt>}{ArrowDown}{ArrowDown}{/Alt}')
    expect(data()).toEqual(['ga', 'cv', 'test'])
    unmount()
    const off = setup({ defaultValue: ['ga', 'test', 'cv'] })
    act(() => off.rows('selected')[1]!.focus())
    await off.user.keyboard('{Alt>}{ArrowUp}{/Alt}')
    expect(off.data()).toEqual(['ga', 'test', 'cv'])
  })

  it('reorders by drag and drop, and disables reordering while the selected side is filtered', async () => {
    const { user, rows, data, search, part } = setup({ reorderable: true, defaultValue: ['ga', 'test', 'cv'] })
    expect(rows('selected')[0]).toHaveAttribute('draggable', 'true')
    const dataTransfer = { setData: vi.fn(), effectAllowed: '', dropEffect: '' }
    fireEvent.dragStart(rows('selected')[0]!, { dataTransfer })
    // jsdom には DragEvent が無いので、clientY を後から足す
    const withY = (event: Event) => Object.defineProperty(event, 'clientY', { value: 10 })
    fireEvent(rows('selected')[2]!, withY(createEvent.dragOver(rows('selected')[2]!, { dataTransfer })))
    expect(rows('selected')[2]).toHaveAttribute('data-drop', 'after')
    fireEvent(rows('selected')[2]!, withY(createEvent.drop(rows('selected')[2]!, { dataTransfer })))
    expect(data()).toEqual(['test', 'cv', 'ga'])
    expect(rows('selected')[2]).not.toHaveAttribute('data-drop')
    await user.type(search('selected'), 'cv')
    expect(rows('selected')[0]).not.toHaveAttribute('draggable')
    expect(part('move-up')).toBeDisabled()
  })

  it('has no axe violations when reorderable', async () => {
    const { container, user, rows } = setup({ reorderable: true, defaultValue: ['ga', 'test'] })
    await user.click(rows('selected')[0]!)
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('DualListbox: Field and validation', () => {
  it('takes its name from Field, names listboxes and buttons, and has no axe violations', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Field label="タグ選択" hint="配信するタグを選びます">
        <DualListbox name="tags" moveAll defaultValue={['ga']} options={TAGS.slice(0, 2)} />
      </Field>,
    )
    expect(screen.getByRole('group', { name: 'タグ選択' })).toBeInTheDocument()
    const lists = screen.getAllByRole('listbox')
    expect(lists).toHaveLength(2)
    expect(lists.every((l) => l.getAttribute('aria-multiselectable') === 'true')).toBe(true)
    expect(screen.getByRole('listbox', { name: '未選択項目' })).toBeInTheDocument()
    const add = screen.getByRole('button', { name: '選んだ項目を選択済み項目に追加' })
    expect(add).toHaveTextContent('追加')
    expect(screen.getByRole('group', { name: 'タグ選択' })).toHaveAccessibleDescription('配信するタグを選びます')
    await user.click(screen.getAllByRole('option')[0]!)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('blocks submission when required and empty, showing the message after the attempt', () => {
    const onSubmit = vi.fn((e: Event) => e.preventDefault())
    const { container } = render(
      <form>
        <Field label="権限" required>
          <DualListbox name="roles" options={TAGS} />
        </Field>
      </form>,
    )
    const form = container.querySelector('form')!
    form.addEventListener('submit', onSubmit)
    expect(form.checkValidity()).toBe(false)
    act(() => void form.reportValidity())
    expect(screen.getByText('この項目は必須です')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: '権限' })).toHaveAttribute('aria-invalid', 'true')
    fireEvent.doubleClick(screen.getAllByRole('option')[0]!)
    expect(form.checkValidity()).toBe(true)
    expect(screen.queryByText('この項目は必須です')).not.toBeInTheDocument()
  })

  it('shows the required message after focus leaves the component', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Field label="権限" required>
          <DualListbox options={TAGS} />
        </Field>
        <input aria-label="次" />
      </>,
    )
    await user.click(screen.getAllByRole('option')[0]!)
    expect(screen.queryByText('この項目は必須です')).not.toBeInTheDocument()
    await user.click(screen.getByRole('textbox', { name: '次' }))
    expect(screen.getByText('この項目は必須です')).toBeInTheDocument()
  })

  it('runs the Field validate with the array of values', () => {
    const validate = vi.fn((v: unknown) => (Array.isArray(v) && v.length > 1 ? '2 件までです' : null))
    render(
      <Field label="権限" validate={validate}>
        <DualListbox options={TAGS} defaultValue={['ga']} />
      </Field>,
    )
    expect(validate).toHaveBeenLastCalledWith(['ga'])
    fireEvent.doubleClick(screen.getAllByRole('option')[0]!)
    expect(validate).toHaveBeenLastCalledWith(['ga', 'test'])
  })
})

describe('DualListbox: misc', () => {
  it('disables everything when disabled and does not submit', () => {
    const { root, part, search, data, rows } = setup({ disabled: true, defaultValue: ['ga'] })
    expect(root).toHaveAttribute('data-disabled')
    expect(part('add')).toBeDisabled()
    expect(search('available')).toBeDisabled()
    expect(data()).toEqual([])
    fireEvent.doubleClick(rows('available')[0]!)
    expect(rows('selected')).toHaveLength(1)
    expect(root.querySelector('[data-part="move"]')).toBeNull()
  })

  it('applies className and classNames to parts and forwards ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { root, part } = setup({ ref, className: 'extra', classNames: { add: 'add-x', option: 'opt-x', listbox: 'lb-x' } })
    expect(ref.current).toBe(root)
    expect(root).toHaveClass('jimble', 'extra')
    expect(part('add')).toHaveClass('add-x')
    expect(root.querySelector('[role="option"]')).toHaveClass('opt-x')
    expect(root.querySelector('[role="listbox"]')).toHaveClass('lb-x')
  })

  it('has no axe violations with zero items', async () => {
    const { container } = render(<DualListbox aria-label="空" />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
