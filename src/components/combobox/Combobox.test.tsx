import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Field } from '../field'
import { Option } from '../select'
import { Combobox, ComboboxOption, type ComboboxItem, type ComboboxProps } from '.'

type AnyProps = Partial<ComboboxProps> & { multiple?: boolean; value?: never; defaultValue?: unknown }

function Prefs(props: AnyProps) {
  const p = props as ComboboxProps
  return (
    <Combobox name="pref" aria-label="都道府県" {...p}>
      <ComboboxOption value="tokyo" keywords="とうきょう">
        東京都
      </ComboboxOption>
      <ComboboxOption value="osaka" keywords="おおさか osaka">
        大阪府
      </ComboboxOption>
      <ComboboxOption value="kyoto" keywords="きょうと">
        京都府
      </ComboboxOption>
      <ComboboxOption value="hokkaido" disabled>
        北海道
      </ComboboxOption>
    </Combobox>
  )
}

function setup(props: AnyProps = {}) {
  const user = userEvent.setup()
  const onSubmit = vi.fn((e: { preventDefault(): void }) => e.preventDefault())
  const utils = render(
    <>
      <form data-testid="form" onSubmit={onSubmit}>
        <Prefs {...props} />
        <button type="reset">リセット</button>
      </form>
      <input aria-label="次" data-testid="after" />
    </>,
  )
  const form = utils.getByTestId('form') as HTMLFormElement
  const input = form.querySelector<HTMLInputElement>('[role="combobox"]')!
  const popup = form.querySelector<HTMLElement>('[data-part="popup"]')!
  const isOpen = () => popup.matches(':popover-open')
  const shown = () => [...form.querySelectorAll('[data-part="option"]')].map((o) => o.textContent!.trim())
  const options = () => [...form.querySelectorAll<HTMLElement>('[data-part="option"]')]
  const chips = () => [...form.querySelectorAll<HTMLElement>('[data-part="chip"]')]
  const chipLabels = () => chips().map((c) => c.textContent!.trim())
  const status = () => form.querySelector('[role="status"]')!.textContent!.trim()
  const data = () => Object.fromEntries(new FormData(form))
  const all = () => new FormData(form).getAll('pref')
  const activeText = () => {
    const id = input.getAttribute('aria-activedescendant')
    return id ? document.getElementById(id)?.textContent?.trim() : undefined
  }
  return { ...utils, user, form, input, popup, isOpen, shown, options, chips, chipLabels, status, data, all, activeText, onSubmit }
}

const tick = (ms = 0) => act(() => new Promise((r) => setTimeout(r, ms)))

describe('Combobox: rendering and value', () => {
  it('shows the label of defaultValue and submits the value', () => {
    const { input, data } = setup({ defaultValue: 'osaka' })
    expect(input.value).toBe('大阪府')
    expect(data()).toEqual({ pref: 'osaka' })
  })

  it('submits nothing when unselected and returns to defaultValue on reset', async () => {
    const { user, input, data, options } = setup({ defaultValue: 'osaka' })
    await user.click(input)
    await user.keyboard('{ArrowDown}')
    await user.click(options()[2]!)
    expect(input.value).toBe('京都府')
    await user.click(screen.getByRole('button', { name: 'リセット' }))
    await tick()
    expect(input.value).toBe('大阪府')
    expect(data()).toEqual({ pref: 'osaka' })
  })

  it('submits nothing when unselected', () => {
    const { data } = setup()
    expect(data()).toEqual({})
  })

  it('has combobox role and aria attributes', () => {
    const { input, popup } = setup()
    expect(input).toHaveAttribute('aria-autocomplete', 'list')
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(input).toHaveAttribute('aria-label', '都道府県')
    const list = popup.querySelector('[role="listbox"]')!
    expect(input).toHaveAttribute('aria-controls', list.id)
  })

  it('renders root with jimble class, data-jimble, className and classNames', async () => {
    const { container } = render(
      <Combobox
        aria-label="x"
        className="extra"
        clearable
        defaultValue="a"
        classNames={{ base: 'b-x', input: 'i-x', popup: 'p-x', listbox: 'l-x', option: 'o-x', clear: 'c-x', toggle: 't-x' }}
      >
        <ComboboxOption value="a">A</ComboboxOption>
      </Combobox>,
    )
    const root = container.firstElementChild as HTMLElement
    expect(root).toHaveAttribute('data-jimble', 'combobox')
    expect(root.className).toContain('jimble')
    expect(root.className).toContain('extra')
    expect(root.className).toContain('b-x')
    expect(root.querySelector('[data-part="input"]')!.className).toContain('i-x')
    expect(root.querySelector('[data-part="popup"]')!.className).toContain('p-x')
    expect(root.querySelector('[data-part="listbox"]')!.className).toContain('l-x')
    expect(root.querySelector('[data-part="option"]')!.className).toContain('o-x')
    expect(root.querySelector('[data-part="clear"]')!.className).toContain('c-x')
    expect(root.querySelector('[data-part="toggle"]')!.className).toContain('t-x')
  })

  it('forwards ref to the input', () => {
    const ref = createRef<HTMLInputElement>()
    render(<Prefs ref={ref} />)
    expect(ref.current).toBeInstanceOf(HTMLInputElement)
    expect(ref.current).toHaveAttribute('role', 'combobox')
  })

  it('accepts items as data and Select Option as children', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Combobox aria-label="色" onValueChange={onValueChange} items={[{ value: 'r', label: '赤', keywords: 'あか' }]}>
        <Option value="g">緑</Option>
      </Combobox>,
    )
    await user.type(screen.getByRole('combobox'), 'あか')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['赤'])
    await user.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenCalledWith('r')
  })
})

describe('Combobox: filtering', () => {
  it('opens and filters as you type, with keywords, kana and case folding', async () => {
    const { user, input, isOpen, shown } = setup()
    await user.type(input, '京')
    expect(isOpen()).toBe(true)
    expect(input).toHaveAttribute('aria-expanded', 'true')
    expect(shown()).toEqual(['東京都', '京都府'])
    await user.clear(input)
    await user.type(input, 'おおさか')
    expect(shown()).toEqual(['大阪府'])
    await user.clear(input)
    await user.type(input, 'オオサカ')
    expect(shown()).toEqual(['大阪府'])
    await user.clear(input)
    await user.type(input, 'OSAKA')
    expect(shown()).toEqual(['大阪府'])
    await user.clear(input)
    await user.type(input, 'ｵｵｻｶ')
    expect(shown()).toEqual(['大阪府'])
  })

  it('shows the no-results message in the popup and the live region', async () => {
    const { user, input, popup, status } = setup()
    await user.type(input, 'zzz')
    expect(popup.querySelector('[data-part="empty"]')).toHaveTextContent('一致する選択肢がありません')
    expect(popup.querySelector('[role="listbox"]')).toHaveAttribute('hidden')
    expect(status()).toContain('一致する')
  })

  it('announces the number of results', async () => {
    const { user, input, status } = setup()
    await user.type(input, '京')
    expect(status()).toContain('2 件')
  })

  it('supports match="starts-with"', async () => {
    const { user, input, shown } = setup({ match: 'starts-with' })
    await user.type(input, '京')
    expect(shown()).toEqual(['京都府'])
  })

  it('supports a custom filter', async () => {
    const { user, input, shown } = setup({ filter: (_q: string, o: ComboboxItem) => o.value === 'tokyo' })
    await user.type(input, 'x')
    expect(shown()).toEqual(['東京都'])
  })

  it('calls onSearch for typing but not onValueChange', async () => {
    const onSearch = vi.fn()
    const onValueChange = vi.fn()
    const { user, input } = setup({ onSearch, onValueChange })
    await user.type(input, '京')
    expect(onSearch).toHaveBeenCalledWith('京')
    expect(onValueChange).not.toHaveBeenCalled()
  })
})

describe('Combobox: keyboard and selection', () => {
  it('activates the first match, selects with Enter, closes and shows the label', async () => {
    const onValueChange = vi.fn()
    const { user, input, isOpen, data, activeText } = setup({ onValueChange })
    await user.type(input, '京')
    expect(activeText()).toBe('東京都')
    await user.keyboard('{ArrowDown}{Enter}')
    expect(data()).toEqual({ pref: 'kyoto' })
    expect(input.value).toBe('京都府')
    expect(isOpen()).toBe(false)
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith('kyoto')
  })

  it('opens all options with ArrowDown and skips disabled ones, stopping at the end', async () => {
    const { user, input, isOpen, shown, activeText } = setup()
    input.focus()
    await user.keyboard('{ArrowDown}')
    expect(isOpen()).toBe(true)
    expect(shown()).toHaveLength(4)
    expect(activeText()).toBe('東京都')
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(activeText()).toBe('京都府')
    await user.keyboard('{ArrowUp}')
    expect(activeText()).toBe('大阪府')
  })

  it('opens with ArrowUp on the last enabled option, or on the selected one', async () => {
    const a = setup()
    a.input.focus()
    await a.user.keyboard('{ArrowUp}')
    expect(a.activeText()).toBe('京都府')
    a.unmount()
    const b = setup({ defaultValue: 'osaka' })
    b.input.focus()
    await b.user.keyboard('{ArrowDown}')
    expect(b.activeText()).toBe('大阪府')
  })

  it('selects by click but not a disabled option', async () => {
    const { user, input, options, data } = setup()
    input.focus()
    await user.keyboard('{ArrowDown}')
    await user.click(options()[3]!)
    expect(data()).toEqual({})
    expect(options()[3]).toHaveAttribute('aria-disabled', 'true')
    await user.click(options()[1]!)
    expect(data()).toEqual({ pref: 'osaka' })
    expect(document.activeElement).toBe(input)
  })

  it('closes on Escape and restores the selected label without changing the value', async () => {
    const { user, input, isOpen, data } = setup({ defaultValue: 'tokyo' })
    await user.click(input)
    await user.type(input, 'abc')
    await user.keyboard('{Escape}')
    expect(isOpen()).toBe(false)
    expect(input.value).toBe('東京都')
    expect(data()).toEqual({ pref: 'tokyo' })
  })

  it('reverts free text on blur (free text is not a value)', async () => {
    const { user, input, data, isOpen } = setup({ defaultValue: 'tokyo' })
    await user.type(input, 'abc')
    await user.tab()
    expect(isOpen()).toBe(false)
    expect(input.value).toBe('東京都')
    expect(data()).toEqual({ pref: 'tokyo' })
  })

  it('does not submit on Enter while open, but does when closed', async () => {
    const { user, input, onSubmit } = setup()
    await user.type(input, '京')
    await user.keyboard('{Enter}')
    expect(onSubmit).not.toHaveBeenCalled()
    await user.keyboard('{Enter}')
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('ignores Enter while IME is composing', async () => {
    const { input, isOpen, data } = setup()
    fireEvent.change(input, { target: { value: 'きょう' } })
    expect(isOpen()).toBe(true)
    fireEvent.compositionStart(input)
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
    expect(isOpen()).toBe(true)
    expect(data()).toEqual({})
  })

  it('clears with the clear button', async () => {
    const onValueChange = vi.fn()
    const { user, form, input, data } = setup({ defaultValue: 'osaka', clearable: true, onValueChange })
    await user.click(form.querySelector('[data-part="clear"]')!)
    expect(data()).toEqual({})
    expect(input.value).toBe('')
    expect(onValueChange).toHaveBeenCalledWith('')
    expect(form.querySelector('[data-part="clear"]')).toBeNull()
  })

  it('opens and closes with the toggle button', async () => {
    const { user, form, isOpen, input } = setup()
    const toggle = form.querySelector<HTMLButtonElement>('[data-part="toggle"]')!
    await user.click(toggle)
    expect(isOpen()).toBe(true)
    expect(document.activeElement).toBe(input)
    await user.click(toggle)
    expect(isOpen()).toBe(false)
  })

  it('does not open when disabled or readOnly', async () => {
    const a = setup({ disabled: true, defaultValue: 'tokyo' })
    expect(a.input).toBeDisabled()
    expect(a.data()).toEqual({})
    a.unmount()
    const b = setup({ readOnly: true })
    b.input.focus()
    await b.user.keyboard('{ArrowDown}')
    expect(b.isOpen()).toBe(false)
  })

  it('reflects options added later', () => {
    const { rerender, getByRole } = render(
      <Combobox aria-label="市" defaultValue="nagoya">
        <ComboboxOption value="tokyo">東京</ComboboxOption>
      </Combobox>,
    )
    expect(getByRole('combobox')).toHaveValue('')
    rerender(
      <Combobox aria-label="市" defaultValue="nagoya">
        <ComboboxOption value="tokyo">東京</ComboboxOption>
        <ComboboxOption value="nagoya">名古屋市</ComboboxOption>
      </Combobox>,
    )
    expect(getByRole('combobox')).toHaveValue('名古屋市')
  })
})

describe('Combobox: controlled', () => {
  it('follows the value prop and reports changes', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { rerender } = render(<Prefs value={'tokyo' as never} onValueChange={onValueChange} />)
    const input = screen.getByRole('combobox')
    expect(input).toHaveValue('東京都')
    await user.clear(input)
    await user.type(input, 'おおさか')
    await user.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenCalledWith('osaka')
    expect(input).toHaveValue('東京都')
    rerender(<Prefs value={'osaka' as never} onValueChange={onValueChange} />)
    expect(input).toHaveValue('大阪府')
  })

  it('follows the open prop', () => {
    const { container, rerender } = render(<Prefs open />)
    const popup = container.querySelector<HTMLElement>('[data-part="popup"]')!
    expect(popup.matches(':popover-open')).toBe(true)
    rerender(<Prefs open={false} />)
    expect(popup.matches(':popover-open')).toBe(false)
  })

  it('works controlled in multiple mode', async () => {
    function Controlled() {
      const [v, setV] = useState<string[]>(['tokyo'])
      return (
        <>
          <Combobox multiple aria-label="x" value={v} onValueChange={setV}>
            <ComboboxOption value="tokyo">東京都</ComboboxOption>
            <ComboboxOption value="osaka">大阪府</ComboboxOption>
          </Combobox>
          <output>{v.join(',')}</output>
        </>
      )
    }
    const user = userEvent.setup()
    render(<Controlled />)
    await user.click(screen.getByRole('combobox'))
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(document.querySelector('output')).toHaveTextContent('tokyo,osaka')
  })
})

describe('Combobox: validation in Field', () => {
  it('blocks submission when required and unselected, and shows the message', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((e: { preventDefault(): void }) => e.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Field label="都道府県" required>
          <Prefs aria-label={undefined} />
        </Field>
        <button type="submit">送信</button>
      </form>,
    )
    await user.click(screen.getByRole('button', { name: '送信' }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('この項目は必須です')).toBeInTheDocument()
    const input = screen.getByRole('combobox', { name: /都道府県/ })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-required', 'true')
    await user.type(input, 'おおさか')
    await user.keyboard('{Enter}')
    await user.click(screen.getByRole('button', { name: '送信' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('shows the message after focus leaves the component (touched)', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Field label="都道府県" required>
          <Prefs aria-label={undefined} />
        </Field>
        <input aria-label="次" />
      </>,
    )
    const input = screen.getByRole('combobox')
    expect(screen.queryByText('この項目は必須です')).toBeNull()
    await user.click(input)
    await user.tab()
    expect(screen.getByText('この項目は必須です')).toBeInTheDocument()
    expect(input.getAttribute('aria-describedby')).toBeTruthy()
  })

  it('associates the Field label with the input', () => {
    render(
      <Field label="担当者" hint="ヒント">
        <Combobox>
          <ComboboxOption value="a">A</ComboboxOption>
        </Combobox>
      </Field>,
    )
    const input = screen.getByRole('combobox', { name: '担当者' })
    expect(input).toHaveAccessibleDescription('ヒント')
    expect(screen.getByRole('listbox', { hidden: true })).toHaveAttribute('aria-label', '担当者')
  })

  it('passes an array to Field validate in multiple mode', async () => {
    const validate = vi.fn((v: unknown) => (Array.isArray(v) && v.length < 2 ? '2 つ選んでください' : null))
    render(
      <Field label="エリア" validate={validate}>
        <Combobox multiple defaultValue={['a']}>
          <ComboboxOption value="a">A</ComboboxOption>
          <ComboboxOption value="b">B</ComboboxOption>
        </Combobox>
      </Field>,
    )
    expect(validate).toHaveBeenCalledWith(['a'])
  })
})

describe('Combobox: load', () => {
  const items = [
    { value: 'a', label: 'アルファ' },
    { value: 'b', label: 'ブラボー' },
  ]

  it('debounces calls and shows returned items as-is (no filtering)', async () => {
    const load = vi.fn(async (q: string) => items.map((i) => ({ ...i, label: `${i.label}:${q}` })))
    // 待ち時間は、負荷が高いマシンで 2 文字の入力にかかる時間より十分に長くする（短いと入力の途中で呼ばれて失敗する）
    const { user, input, shown } = setup({ load, loadDelay: 300 })
    await user.type(input, 'ab')
    expect(load).not.toHaveBeenCalled()
    await tick(400)
    expect(load).toHaveBeenCalledTimes(1)
    expect(load.mock.calls[0]![0]).toBe('ab')
    expect(shown()).toEqual(['アルファ:ab', 'ブラボー:ab'])
  })

  it('shows loading, discards stale results and aborts the old signal', async () => {
    const signals: AbortSignal[] = []
    const resolvers: Array<(v: ComboboxItem[]) => void> = []
    const load = (_q: string, signal: AbortSignal) => {
      signals.push(signal)
      return new Promise<ComboboxItem[]>((r) => resolvers.push(r))
    }
    const { user, input, popup, shown, status } = setup({ load, loadDelay: 0 })
    await user.type(input, 'a')
    await tick(10)
    expect(popup.querySelector('[data-part="empty"]')).toHaveTextContent('読み込み中')
    expect(status()).toContain('読み込み中')
    await user.type(input, 'b')
    await tick(10)
    expect(signals[0]!.aborted).toBe(true)
    await act(async () => {
      resolvers[0]!([{ value: 'old', label: '古い' }])
      resolvers[1]!([{ value: 'new', label: '新しい' }])
    })
    expect(shown()).toEqual(['新しい'])
  })

  it('shows the error and calls onLoadError when loading fails', async () => {
    const onLoadError = vi.fn()
    const { user, input, popup } = setup({ load: () => Promise.reject(new Error('500')), loadDelay: 0, onLoadError })
    await user.type(input, 'x')
    await tick(20)
    expect(onLoadError).toHaveBeenCalledTimes(1)
    expect(popup.querySelector('[data-part="empty"]')).toHaveTextContent('読み込めません')
  })

  it('does not call load below loadMinLength and prompts to type', async () => {
    const load = vi.fn(async () => items)
    const { user, input, popup } = setup({ load, loadDelay: 0, loadMinLength: 2 })
    await user.type(input, 'a')
    await tick(10)
    expect(load).not.toHaveBeenCalled()
    expect(popup.querySelector('[data-part="empty"]')).toHaveTextContent('2 文字')
    await user.type(input, 'b')
    await tick(10)
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('loads with an empty query when opened, and labels selection from items', async () => {
    const { user, input, shown, data } = setup({
      defaultValue: 'z',
      items: [{ value: 'z', label: 'ゼータ' }],
      load: async () => items,
    })
    expect(input.value).toBe('ゼータ')
    input.focus()
    await user.keyboard('{ArrowDown}')
    await tick(10)
    expect(shown()).toEqual(['アルファ', 'ブラボー'])
    await user.keyboard('{Enter}')
    expect(data()).toEqual({ pref: 'a' })
    expect(input.value).toBe('アルファ')
  })
})

describe('Combobox: multiple', () => {
  it('adds chips, submits all values under the same name and stays open', async () => {
    const onValueChange = vi.fn()
    const { user, input, isOpen, chipLabels, all, status } = setup({ multiple: true, onValueChange })
    await user.type(input, 'おおさか')
    await user.keyboard('{Enter}')
    expect(isOpen()).toBe(true)
    expect(input.value).toBe('')
    expect(chipLabels()).toEqual(['大阪府'])
    expect(status()).toContain('「大阪府」を選択しました')
    await user.type(input, 'とうきょう')
    await user.keyboard('{Enter}')
    expect(all()).toEqual(['osaka', 'tokyo'])
    expect(onValueChange).toHaveBeenLastCalledWith(['osaka', 'tokyo'])
    expect(input.closest('[data-jimble]')!.querySelector('[role="listbox"]')).toHaveAttribute('aria-multiselectable', 'true')
  })

  it('toggles off when picked again, and removes via chip button or Backspace', async () => {
    const { user, form, input, all } = setup({ multiple: true, defaultValue: ['tokyo', 'osaka', 'kyoto'] })
    input.focus()
    await user.keyboard('{ArrowDown}{Enter}')
    expect(all()).toEqual(['osaka', 'kyoto'])
    await user.click(form.querySelector('[aria-label="大阪府 を削除"]')!)
    expect(all()).toEqual(['kyoto'])
    expect(document.activeElement).toBe(input)
    await user.keyboard('{Escape}{Backspace}')
    expect(all()).toEqual([])
  })

  it('returns to defaultValue on reset', async () => {
    const { user, input, all } = setup({ multiple: true, defaultValue: ['tokyo'] })
    input.focus()
    await user.keyboard('{Backspace}')
    expect(all()).toEqual([])
    await user.click(screen.getByRole('button', { name: 'リセット' }))
    await tick()
    expect(all()).toEqual(['tokyo'])
  })

  it('keeps selected items when filtering', async () => {
    const { user, input, chipLabels } = setup({ multiple: true, defaultValue: ['tokyo'] })
    await user.type(input, 'おおさか')
    expect(chipLabels()).toEqual(['東京都'])
  })

  it('disables unselected options at maxItems and announces it', async () => {
    const { user, input, options, all, status, activeText } = setup({ multiple: true, maxItems: 1, defaultValue: ['tokyo'] })
    input.focus()
    await user.keyboard('{ArrowDown}')
    expect(options()[1]).toHaveAttribute('aria-disabled', 'true')
    await user.click(options()[1]!)
    expect(all()).toEqual(['tokyo'])
    expect(status()).toContain('最大 1 件')
    // 矢印キーは選べない候補を飛ばす
    await user.keyboard('{ArrowDown}')
    expect(activeText()).toBe('東京都')
    await user.keyboard('{Enter}')
    expect(all()).toEqual([])
    expect(options()[1]).not.toHaveAttribute('aria-disabled')
  })
})

describe('Combobox: chips reordering', () => {
  it('moves focus between input and chips with arrows', async () => {
    const { user, input, chips } = setup({ multiple: true, defaultValue: ['tokyo', 'osaka', 'kyoto'] })
    input.focus()
    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(chips()[2])
    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(chips()[1])
    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(document.activeElement).toBe(input)
  })

  it('reorders with Alt+arrows, updating order, onReorder and announcement, keeping focus', async () => {
    const onReorder = vi.fn()
    const { user, chips, all, status } = setup({
      multiple: true,
      reorderable: true,
      onReorder,
      defaultValue: ['tokyo', 'osaka', 'kyoto'],
    })
    act(() => chips()[2]!.focus())
    await user.keyboard('{Alt>}{ArrowLeft}{/Alt}')
    expect(all()).toEqual(['tokyo', 'kyoto', 'osaka'])
    expect(onReorder).toHaveBeenCalledWith(['tokyo', 'kyoto', 'osaka'])
    expect(status()).toContain('3 件中 2 番目')
    expect((document.activeElement as HTMLElement).dataset.value).toBe('kyoto')
    await user.keyboard('{Alt>}{Home}{/Alt}')
    expect(all()).toEqual(['kyoto', 'tokyo', 'osaka'])
  })

  it('does not reorder without reorderable', async () => {
    const { user, chips, all } = setup({ multiple: true, defaultValue: ['tokyo', 'osaka'] })
    act(() => chips()[1]!.focus())
    await user.keyboard('{Alt>}{ArrowLeft}{/Alt}')
    expect(all()).toEqual(['tokyo', 'osaka'])
    expect(chips()[0]!.querySelector('[data-part="chip-move"]')).toBeNull()
  })

  it('removes a chip with Delete and focuses the next chip', async () => {
    const { user, chips, all } = setup({ multiple: true, defaultValue: ['tokyo', 'osaka', 'kyoto'] })
    act(() => chips()[1]!.focus())
    await user.keyboard('{Delete}')
    expect(all()).toEqual(['tokyo', 'kyoto'])
    expect((document.activeElement as HTMLElement).dataset.value).toBe('kyoto')
  })

  it('reorders by drag and drop', () => {
    const { chips, all, chipLabels } = setup({ multiple: true, reorderable: true, defaultValue: ['tokyo', 'osaka', 'kyoto'] })
    expect(chips()[0]).toHaveAttribute('draggable', 'true')
    const target = chips()[2]!
    target.getBoundingClientRect = () => ({ left: 0, width: 100, right: 100, top: 0, bottom: 20, height: 20, x: 0, y: 0, toJSON() {} })
    fireEvent.dragStart(chips()[0]!)
    const drag = (type: string) => new MouseEvent(type, { bubbles: true, cancelable: true, clientX: 99 })
    fireEvent(target, drag('dragover'))
    expect(chips()[2]).toHaveAttribute('data-drop', 'after')
    fireEvent(chips()[2]!, drag('drop'))
    expect(all()).toEqual(['osaka', 'kyoto', 'tokyo'])
    expect(chipLabels()).toEqual(['大阪府', '京都府', '東京都'])
  })

  it('moves with the previous / next buttons and keeps focus on the chip', async () => {
    const { user, chips, all } = setup({ multiple: true, reorderable: true, defaultValue: ['tokyo', 'osaka'] })
    const prev = chips()[1]!.querySelector<HTMLButtonElement>('[aria-label="大阪府 を前へ移動"]')!
    expect(chips()[0]!.querySelector('[aria-label="東京都 を前へ移動"]')).toBeDisabled()
    await user.click(prev)
    expect(all()).toEqual(['osaka', 'tokyo'])
    expect((document.activeElement as HTMLElement).dataset.value).toBe('osaka')
  })
})

describe('Combobox: creatable', () => {
  it('offers to add text without a match, and Enter makes it the value', async () => {
    const onCreate = vi.fn()
    const { user, input, shown, data, status } = setup({ creatable: true, onCreate })
    await user.type(input, '名古屋')
    expect(shown()).toEqual(['「名古屋」を追加'])
    await user.keyboard('{Enter}')
    expect(data()).toEqual({ pref: '名古屋' })
    expect(input.value).toBe('名古屋')
    expect(onCreate).toHaveBeenCalledWith({ value: '名古屋', label: '名古屋' })
    expect(status()).toContain('「名古屋」を追加しました')
  })

  it('does not offer to add when an item with the same label exists; matches come first', async () => {
    const { user, input, shown } = setup({ creatable: true })
    await user.type(input, 'とうきょう')
    expect(shown()).toEqual(['東京都', '「とうきょう」を追加'])
    await user.clear(input)
    await user.type(input, '東京都')
    expect(shown()).toEqual(['東京都'])
  })

  it('keeps created items as chips and later candidates in multiple mode', async () => {
    const { user, input, chipLabels, shown } = setup({ creatable: true, multiple: true })
    await user.type(input, '名古屋')
    await user.keyboard('{Enter}')
    expect(chipLabels()).toEqual(['名古屋'])
    await user.type(input, '名古屋')
    expect(shown()).toEqual(['名古屋'])
  })

  it('uses the create function (async, null cancels)', async () => {
    const create = vi.fn(async (text: string) => (text === 'no' ? null : { value: `new-${text}`, label: text }))
    const { user, input, data } = setup({ creatable: true, create })
    await user.type(input, 'no')
    await user.keyboard('{Enter}')
    expect(data()).toEqual({})
    await user.clear(input)
    await user.type(input, 'ヤマダ')
    await user.keyboard('{Enter}')
    expect(data()).toEqual({ pref: 'new-ヤマダ' })
    expect(input.value).toBe('ヤマダ')
  })
})

describe('Combobox: groups', () => {
  it('groups options under headings at the first occurrence, with matching arrow order', async () => {
    const user = userEvent.setup()
    render(
      <Combobox aria-label="都市">
        <ComboboxOption value="tokyo" group="関東">
          東京
        </ComboboxOption>
        <ComboboxOption value="osaka" group="関西">
          大阪
        </ComboboxOption>
        <ComboboxOption value="yokohama" group="関東">
          横浜
        </ComboboxOption>
        <ComboboxOption value="other">その他</ComboboxOption>
      </Combobox>,
    )
    const input = screen.getByRole('combobox')
    input.focus()
    await user.keyboard('{ArrowDown}')
    const groups = screen.getAllByRole('group')
    expect(groups.map((g) => g.getAttribute('aria-labelledby') && document.getElementById(g.getAttribute('aria-labelledby')!)!.textContent)).toEqual(['関東', '関西'])
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['東京', '横浜', '大阪', 'その他'])
    await user.keyboard('{ArrowDown}')
    expect(document.getElementById(input.getAttribute('aria-activedescendant')!)).toHaveTextContent('横浜')
  })

  it('filters by group name only with searchGroup', async () => {
    const user = userEvent.setup()
    const make = (searchGroup: boolean) => (
      <Combobox aria-label="都市" searchGroup={searchGroup}>
        <ComboboxOption value="tokyo" group="関東">
          東京
        </ComboboxOption>
        <ComboboxOption value="osaka" group="関西">
          大阪
        </ComboboxOption>
      </Combobox>
    )
    const { rerender } = render(make(false))
    await user.type(screen.getByRole('combobox'), '関東')
    expect(screen.queryAllByRole('option')).toHaveLength(0)
    rerender(make(true))
    await user.type(screen.getByRole('combobox'), '{Backspace}東')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['東京'])
  })
})

describe('Combobox: accessibility (axe)', () => {
  it('has no violations closed, open and with no results inside a Field', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Field label="都道府県">
        <Combobox name="pref" defaultValue="osaka">
          <ComboboxOption value="tokyo">東京都</ComboboxOption>
          <ComboboxOption value="osaka">大阪府</ComboboxOption>
        </Combobox>
      </Field>,
    )
    expect(await axe(container)).toHaveNoViolations()
    const input = screen.getByRole('combobox')
    input.focus()
    await user.keyboard('{ArrowDown}')
    expect(await axe(container)).toHaveNoViolations()
    await user.clear(input)
    await user.type(input, 'zzz')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no violations with chips, reorder buttons, create row and groups', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Field label="タグ">
        <Combobox name="t" multiple creatable reorderable defaultValue={['a', 'b']}>
          <ComboboxOption value="a" group="G">
            A
          </ComboboxOption>
          <ComboboxOption value="b">B</ComboboxOption>
        </Combobox>
      </Field>,
    )
    expect(await axe(container)).toHaveNoViolations()
    const input = screen.getByRole('combobox')
    await user.type(input, 'new')
    expect(await axe(container)).toHaveNoViolations()
    await user.keyboard('{Escape}{ArrowLeft}')
    expect(await axe(container)).toHaveNoViolations()
  })
})
