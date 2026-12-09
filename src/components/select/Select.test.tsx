import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useCallback, useMemo, useState, type ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { FieldContext, type FieldContextValue } from '../../internal/field-context'
import { Option, Select, type SelectProps } from '.'


/** テスト専用の最小の Field（ラベル・ヒント・エラーの表示と登録だけ） */
function TestField(props: { label: string; required?: boolean; hint?: string; error?: string; children: ReactNode }) {
  const { label, required = false, hint, error, children } = props
  const [controlId, setControlId] = useState('')
  const [messages, setMessages] = useState<Record<string, string>>({})
  const register = useCallback((id: string) => {
    setControlId((cur) => cur || id)
    return () => setControlId((cur) => (cur === id ? '' : cur))
  }, [])
  const report = useCallback((id: string, message: string) => {
    setMessages((cur) => (cur[id] === message ? cur : { ...cur, [id]: message }))
  }, [])
  const runValidator = useCallback(() => '', [])
  const shownError = error || Object.values(messages).find(Boolean)
  const value = useMemo<FieldContextValue>(
    () => ({
      controlId,
      labelId: 'tf-label',
      hintId: hint ? 'tf-hint' : undefined,
      errorId: shownError ? 'tf-error' : undefined,
      label,
      required,
      explicitError: Boolean(error),
      invalid: Boolean(shownError),
      register,
      report,
      runValidator,
    }),
    [controlId, hint, shownError, label, required, error, register, report, runValidator],
  )
  return (
    <FieldContext.Provider value={value}>
      <label id="tf-label" htmlFor={controlId}>
        {label}
      </label>
      {children}
      {hint ? <p id="tf-hint">{hint}</p> : null}
      {shownError ? <p id="tf-error">{shownError}</p> : null}
    </FieldContext.Provider>
  )
}

function Plans(props: Partial<SelectProps>) {
  return (
    <Select name="plan" aria-label="プラン" {...props}>
      <Option value="free">無料</Option>
      <Option value="pro">Pro</Option>
      <Option value="biz" disabled>
        Business
      </Option>
      <Option value="ent">Enterprise</Option>
    </Select>
  )
}

function setup(props: Partial<SelectProps> = {}) {
  const user = userEvent.setup()
  const utils = render(
    <>
      <form data-testid="form">
        <Plans {...props} />
        <button type="reset">リセット</button>
      </form>
      <input aria-label="次" data-testid="after" />
    </>,
  )
  const form = utils.getByTestId('form') as HTMLFormElement
  const trigger = form.querySelector<HTMLButtonElement>('[data-part="button"]')!
  const list = form.querySelector<HTMLElement>('[role="listbox"]')!
  const options = () => [...list.querySelectorAll<HTMLElement>('[role="option"]')]
  const isOpen = () => list.matches(':popover-open')
  const data = () => Object.fromEntries(new FormData(form))
  return { ...utils, user, form, trigger, list, options, isOpen, data, after: utils.getByTestId('after') }
}

describe('Select: rendering and value', () => {
  it('shows the placeholder when nothing is selected, or the selected label', () => {
    const a = setup()
    expect(a.trigger).toHaveTextContent('選択してください')
    a.unmount()
    const b = setup({ defaultValue: 'pro', placeholder: 'プランを選択' })
    expect(b.trigger).toHaveTextContent('Pro')
    b.unmount()
    const c = setup({ placeholder: 'プランを選択' })
    expect(c.trigger).toHaveTextContent('プランを選択')
  })

  it('renders root with jimble class, data-jimble and classNames', () => {
    const { container } = render(
      <Select aria-label="x" className="extra" classNames={{ button: 'b-x', value: 'v-x', listbox: 'l-x', option: 'o-x' }}>
        <Option value="a">A</Option>
      </Select>,
    )
    const root = container.firstElementChild as HTMLElement
    expect(root).toHaveAttribute('data-jimble', 'select')
    expect(root.className).toContain('jimble')
    expect(root.className).toContain('extra')
    expect(root.querySelector('[data-part="button"]')!.className).toContain('b-x')
    expect(root.querySelector('[data-part="value"]')!.className).toContain('v-x')
    expect(root.querySelector('[data-part="listbox"]')!.className).toContain('l-x')
    expect(root.querySelector('[data-part="option"]')!.className).toContain('o-x')
  })

  it('forwards ref to the trigger button', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<Plans ref={ref} />)
    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
    expect(ref.current).toHaveAttribute('aria-haspopup', 'listbox')
  })

  it('submits the selected value with name, and nothing when unselected', () => {
    const a = setup()
    expect(a.data()).toEqual({})
    a.unmount()
    const b = setup({ defaultValue: 'ent' })
    expect(b.data()).toEqual({ plan: 'ent' })
  })

  it('returns to defaultValue on form reset', async () => {
    const { user, trigger, options, data } = setup({ defaultValue: 'pro' })
    await user.click(trigger)
    await user.click(options()[3]!)
    expect(trigger).toHaveTextContent('Enterprise')
    await user.click(screen.getByRole('button', { name: 'リセット' }))
    expect(trigger).toHaveTextContent('Pro')
    expect(data()).toEqual({ plan: 'pro' })
  })

  it('is disabled: cannot open and is not submitted', async () => {
    const { user, trigger, isOpen, data } = setup({ disabled: true, defaultValue: 'pro' })
    expect(trigger).toBeDisabled()
    expect(data()).toEqual({})
    await user.click(trigger)
    expect(isOpen()).toBe(false)
  })

  it('shows "no options" when there are no options', () => {
    render(<Select aria-label="空" />)
    expect(screen.getByRole('listbox', { hidden: true })).toHaveTextContent('選択肢がありません')
  })

  it('accepts options as data', async () => {
    const onValueChange = vi.fn()
    const user = userEvent.setup()
    render(
      <Select
        aria-label="色"
        onValueChange={onValueChange}
        options={[
          { value: 'r', label: '赤' },
          { value: 'g', label: '緑', disabled: true },
        ]}
      />,
    )
    await user.click(screen.getByRole('button'))
    await user.click(screen.getByRole('option', { name: '赤' }))
    expect(onValueChange).toHaveBeenCalledWith('r')
    expect(screen.getByRole('button')).toHaveTextContent('赤')
  })

  it('uses the text as value when Option has no value', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Select aria-label="果物" onValueChange={onValueChange}>
        <Option>Apple</Option>
      </Select>,
    )
    await user.click(screen.getByRole('button'))
    await user.click(screen.getByRole('option', { name: 'Apple' }))
    expect(onValueChange).toHaveBeenCalledWith('Apple')
  })
})

describe('Select: mouse', () => {
  it('opens on click and focuses the selected (or first enabled) option', async () => {
    const a = setup()
    await a.user.click(a.trigger)
    expect(a.isOpen()).toBe(true)
    expect(a.trigger).toHaveAttribute('aria-expanded', 'true')
    expect(document.activeElement).toBe(a.options()[0])
    a.unmount()
    const b = setup({ defaultValue: 'ent' })
    await b.user.click(b.trigger)
    expect(document.activeElement).toBe(b.options()[3])
  })

  it('selects on option click, fires onValueChange once, closes and returns focus', async () => {
    const onValueChange = vi.fn()
    const { user, trigger, options, isOpen, data } = setup({ onValueChange })
    await user.click(trigger)
    await user.click(options()[1]!)
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith('pro')
    expect(data()).toEqual({ plan: 'pro' })
    expect(isOpen()).toBe(false)
    expect(document.activeElement).toBe(trigger)
    expect(options()[1]).toHaveAttribute('aria-selected', 'true')
    expect(options()[1]).toHaveAttribute('data-selected')
    // 同じ選択肢を選び直しても通知しない
    await user.click(trigger)
    await user.click(options()[1]!)
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  it('does not select a disabled option, and closes when the button is pressed again', async () => {
    const onValueChange = vi.fn()
    const { user, trigger, options, isOpen } = setup({ onValueChange })
    await user.click(trigger)
    fireEvent.click(options()[2]!)
    expect(onValueChange).not.toHaveBeenCalled()
    expect(isOpen()).toBe(true)
    await user.click(trigger)
    expect(isOpen()).toBe(false)
  })

  it('syncs state when the popover is light-dismissed and returns focus from inside', async () => {
    const onOpenChange = vi.fn()
    const { user, trigger, list, isOpen } = setup({ onOpenChange })
    await user.click(trigger)
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    act(() => list.hidePopover())
    expect(isOpen()).toBe(false)
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    expect(onOpenChange).toHaveBeenCalledTimes(2)
    expect(document.activeElement).toBe(trigger)
  })
})

describe('Select: keyboard', () => {
  it('opens with ArrowDown / ArrowUp (Up focuses the last enabled) and Enter', async () => {
    const { user, trigger, options, isOpen } = setup()
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    expect(isOpen()).toBe(true)
    expect(document.activeElement).toBe(options()[0])
    await user.keyboard('{Escape}')
    await user.keyboard('{ArrowUp}')
    expect(document.activeElement).toBe(options()[3])
    await user.keyboard('{Escape}')
    expect(isOpen()).toBe(false)
    await user.keyboard('{Enter}')
    expect(isOpen()).toBe(true)
  })

  it('moves with arrows / Home / End (skipping disabled, stopping at ends) and selects with Enter', async () => {
    const { user, trigger, options, isOpen, data } = setup()
    trigger.focus()
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(document.activeElement).toBe(options()[1])
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(options()[3])
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(options()[3])
    await user.keyboard('{Home}')
    expect(document.activeElement).toBe(options()[0])
    expect(options()[0]).toHaveAttribute('tabindex', '0')
    expect(options()[1]).toHaveAttribute('tabindex', '-1')
    await user.keyboard('{End}{Enter}')
    expect(data()).toEqual({ plan: 'ent' })
    expect(isOpen()).toBe(false)
  })

  it('selects with Space', async () => {
    const { user, trigger, data } = setup()
    trigger.focus()
    await user.keyboard('{ArrowDown}{ArrowDown} ')
    expect(data()).toEqual({ plan: 'pro' })
  })

  it('closes on Escape without changing the value and returns focus', async () => {
    const { user, trigger, isOpen, data } = setup({ defaultValue: 'pro' })
    trigger.focus()
    await user.keyboard('{ArrowDown}{ArrowDown}{Escape}')
    expect(data()).toEqual({ plan: 'pro' })
    expect(isOpen()).toBe(false)
    expect(document.activeElement).toBe(trigger)
  })

  it('closes synchronously on Tab and moves to the next element', async () => {
    const { user, trigger, isOpen, data } = setup({ defaultValue: 'pro' })
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    await user.tab()
    expect(isOpen()).toBe(false)
    expect(data()).toEqual({ plan: 'pro' })
    // ボタンの次の要素（このテストではリセットボタン）へ進む
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'リセット' }))
  })

  it('changes the value by typing while closed, like a native select', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
      const onValueChange = vi.fn()
      render(
        <Select aria-label="果物" onValueChange={onValueChange}>
          <Option value="a">Apple</Option>
          <Option value="b">Banana</Option>
          <Option value="c">Blueberry</Option>
        </Select>,
      )
      const trigger = screen.getByRole('button')
      trigger.focus()
      await user.keyboard('b')
      expect(onValueChange).toHaveBeenLastCalledWith('b')
      act(() => vi.advanceTimersByTime(700))
      await user.keyboard('b')
      expect(onValueChange).toHaveBeenLastCalledWith('c')
      expect(trigger).toHaveAttribute('aria-expanded', 'false')
    } finally {
      vi.useRealTimers()
    }
  })

  it('typeahead inside the list only moves focus', async () => {
    const onValueChange = vi.fn()
    const { user, trigger, options } = setup({ onValueChange })
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    await user.keyboard('e')
    expect(document.activeElement).toBe(options()[3])
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('ignores typeahead while IME is composing', async () => {
    const { user, trigger, options } = setup()
    trigger.focus()
    await user.keyboard('{ArrowDown}')
    const first = options()[0]!
    fireEvent.compositionStart(first)
    fireEvent.keyDown(first, { key: 'E' })
    expect(document.activeElement).toBe(first)
  })
})

describe('Select: controlled', () => {
  it('follows the value prop and reports changes', async () => {
    const onValueChange = vi.fn()
    const user = userEvent.setup()
    const { rerender } = render(<Plans value="free" onValueChange={onValueChange} />)
    const trigger = screen.getByRole('button')
    expect(trigger).toHaveTextContent('無料')
    await user.click(trigger)
    await user.click(screen.getByRole('option', { name: 'Pro' }))
    expect(onValueChange).toHaveBeenCalledWith('pro')
    expect(trigger).toHaveTextContent('無料')
    rerender(<Plans value="ent" onValueChange={onValueChange} />)
    expect(trigger).toHaveTextContent('Enterprise')
  })

  it('follows the open prop', () => {
    const { rerender } = render(<Plans open={false} />)
    const list = screen.getByRole('listbox', { hidden: true })
    expect(list.matches(':popover-open')).toBe(false)
    rerender(<Plans open />)
    expect(list.matches(':popover-open')).toBe(true)
    expect(document.activeElement).toBe(within(list).getAllByRole('option')[0])
  })
})

describe('Select: roles and names', () => {
  it('has listbox / option roles and aria-controls', () => {
    const { trigger, list, options } = setup({ defaultValue: 'pro' })
    expect(trigger).toHaveAttribute('aria-haspopup', 'listbox')
    expect(trigger).toHaveAttribute('aria-controls', list.id)
    expect(options().map((o) => o.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false', 'false'])
    expect(options().map((o) => o.getAttribute('aria-disabled'))).toEqual([null, null, 'true', null])
  })

  it('names the button "label + current value"', () => {
    setup({ defaultValue: 'pro' })
    expect(screen.getByRole('button', { name: 'プラン Pro' })).toBeInTheDocument()
  })

  it('uses the Field label, hint and error, and announces required in the name', () => {
    render(
      <TestField label="プラン" hint="あとから変更できます" error="選択してください" required>
        <Select>
          <Option value="a">A</Option>
        </Select>
      </TestField>,
    )
    const trigger = screen.getByRole('button', { name: /プラン \(必須\)/ })
    expect(screen.getByText('プラン', { selector: 'label' })).toHaveAttribute('for', trigger.id)
    expect(trigger).toHaveAttribute('aria-describedby', 'tf-hint tf-error')
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).not.toHaveAttribute('aria-required')
  })
})

describe('Select: validation', () => {
  it('blocks submission when required and unselected, and shows the message in the Field', async () => {
    const onSubmit = vi.fn((e: SubmitEvent) => e.preventDefault())
    const user = userEvent.setup()
    render(
      <form onSubmit={(e) => onSubmit(e.nativeEvent as SubmitEvent)}>
        <TestField label="役割" required>
          <Select name="role">
            <Option value="admin">管理者</Option>
            <Option value="viewer">閲覧者</Option>
          </Select>
        </TestField>
        <button type="submit">送信</button>
      </form>,
    )
    await user.click(screen.getByRole('button', { name: '送信' }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(await screen.findByText('この項目は必須です')).toHaveAttribute('id', 'tf-error')
    const trigger = screen.getByRole('button', { name: /役割/ })
    expect(trigger).toHaveAttribute('aria-invalid', 'true')

    await user.click(trigger)
    await user.click(screen.getByRole('option', { name: '管理者' }))
    expect(trigger).not.toHaveAttribute('aria-invalid')
    await user.click(screen.getByRole('button', { name: '送信' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('shows the message after focus leaves the select (touched)', async () => {
    const user = userEvent.setup()
    render(
      <>
        <TestField label="役割" required>
          <Select>
            <Option value="admin">管理者</Option>
          </Select>
        </TestField>
        <input aria-label="次" />
      </>,
    )
    expect(screen.queryByText('この項目は必須です')).toBeNull()
    await user.click(screen.getByRole('button', { name: /役割/ }))
    await user.keyboard('{Escape}')
    await user.tab()
    expect(screen.getByText('この項目は必須です', { selector: 'p' })).toBeInTheDocument()
  })

  it('checkValidity reflects required outside a Field', () => {
    const { form } = setup({ required: true })
    expect(form.checkValidity()).toBe(false)
  })
})

describe('Select: accessibility (axe)', () => {
  it('has no violations when closed, open, invalid and disabled', async () => {
    const a = setup({ defaultValue: 'pro' })
    expect(await axe(a.container)).toHaveNoViolations()
    await a.user.click(a.trigger)
    expect(a.isOpen()).toBe(true)
    expect(await axe(a.container)).toHaveNoViolations()
    a.unmount()
    const b = render(
      <TestField label="プラン" error="エラー" required>
        <Select disabled>
          <Option value="a">A</Option>
        </Select>
      </TestField>,
    )
    expect(await axe(b.container)).toHaveNoViolations()
  })
})

describe('Select: empty option values', () => {
  it('does not warn for an explicit value="" (a "none" choice), but warns when value cannot be derived', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(
      <Select aria-label="出発点" defaultValue="">
        <Option value="">使わない</Option>
        <Option value="a">A</Option>
      </Select>,
    )
    expect(spy).not.toHaveBeenCalled()
    render(
      <Select aria-label="別">
        <Option>
          <b>太字</b>
        </Option>
      </Select>,
    )
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('値が空です'))
    spy.mockRestore()
  })
})
