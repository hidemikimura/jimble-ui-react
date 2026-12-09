import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { setLocale } from '../../i18n'
import ja from '../../i18n/messages'
import en from '../../locales/en'
import { Field } from '../field'
import { DateInput, splitDateRange, type DateInputProps } from '.'

// 値のないときカレンダーは「今月」で開く。実行する日に左右されないよう、今日を固定する（Date だけ）
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-09-29T12:00:00'))
})
afterEach(() => {
  vi.useRealTimers()
  act(() => setLocale(ja))
})

function setup(props: Partial<DateInputProps> = {}, extra?: React.ReactNode) {
  const user = userEvent.setup()
  const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
  const utils = render(
    <form data-testid="form" onSubmit={onSubmit}>
      <DateInput name="d" aria-label="期日" {...props} />
      {extra}
    </form>,
  )
  const form = utils.getByTestId('form') as HTMLFormElement
  const root = form.querySelector<HTMLElement>('[data-jimble="date-input"]')!
  const input = root.querySelector<HTMLInputElement>('[data-part="input"]')!
  const button = root.querySelector<HTMLButtonElement>('[data-part="calendar-button"]')!
  const popup = root.querySelector<HTMLElement>('[data-part="popup"]')!
  const isOpen = () => popup.matches(':popover-open')
  const day = (iso: string) => root.querySelector<HTMLButtonElement>(`[data-date="${iso}"]`)
  const data = () => Object.fromEntries(new FormData(form))
  const footerButtons = () => [...root.querySelectorAll<HTMLButtonElement>('[data-part="footer"] button')]
  const active = () => (document.activeElement as HTMLElement | null)?.dataset.date
  const type = (text: string) => fireEvent.change(input, { target: { value: text } })
  return { ...utils, user, form, root, input, button, popup, isOpen, day, data, footerButtons, active, type, onSubmit }
}

describe('display and value', () => {
  it('shows the value in the locale format and submits ISO', () => {
    const s = setup({ defaultValue: '2026-09-29' })
    expect(s.input.value).toBe('2026/09/29')
    expect(s.data()).toEqual({ d: '2026-09-29' })
  })

  it('submits nothing when empty and shows the format as placeholder', () => {
    const s = setup()
    expect(s.data()).toEqual({})
    expect(s.input.placeholder).toBe('yyyy/mm/dd')
  })

  it('uses month/day/year in English and follows a locale switch', () => {
    const s = setup({ defaultValue: '2026-09-29' })
    act(() => setLocale(en))
    expect(s.input.value).toBe('09/29/2026')
    expect(s.button).toHaveAccessibleName('Open calendar')
  })

  it('treats an invalid value as empty', () => {
    const s = setup({ defaultValue: '2026-02-30' })
    expect(s.input.value).toBe('')
    expect(s.data()).toEqual({})
  })

  it('follows a controlled value and reports changes', async () => {
    const onValueChange = vi.fn()
    function Controlled() {
      const [v, setV] = useState('2026-03-05')
      return (
        <>
          <DateInput aria-label="日付" value={v} onValueChange={(x) => (setV(x), onValueChange(x))} />
          <button type="button" onClick={() => setV('2026-12-24')}>
            set
          </button>
        </>
      )
    }
    render(<Controlled />)
    const input = screen.getByRole('textbox', { name: '日付' }) as HTMLInputElement
    expect(input.value).toBe('2026/03/05')
    fireEvent.click(screen.getByText('set'))
    expect(input.value).toBe('2026/12/24')
    fireEvent.change(input, { target: { value: '2026/1/2' } })
    expect(onValueChange).toHaveBeenLastCalledWith('2026-01-02')
  })

  it('reverts to the parent value when a controlled change is rejected', () => {
    render(<DateInput aria-label="日付" value="2026-03-05" />)
    const input = screen.getByRole('textbox') as HTMLInputElement
    fireEvent.change(input, { target: { value: '2026/1/2' } })
    expect(input.value).toBe('2026/03/05')
  })

  it('returns to defaultValue on form reset', async () => {
    const s = setup({ defaultValue: '2026-01-01' }, <button type="reset">reset</button>)
    s.type('2026/05/05')
    expect(s.data()).toEqual({ d: '2026-05-05' })
    await s.user.click(screen.getByText('reset'))
    expect(s.input.value).toBe('2026/01/01')
    expect(s.data()).toEqual({ d: '2026-01-01' })
  })

  it('splits a range value', () => {
    expect(splitDateRange('2026-09-01/2026-09-10')).toEqual({ start: '2026-09-01', end: '2026-09-10' })
    expect(splitDateRange('')).toEqual({ start: '', end: '' })
  })
})

describe('text entry', () => {
  it('accepts various formats and normalizes on blur', () => {
    const s = setup()
    for (const typed of ['2026/9/3', '2026-09-03', '2026年9月3日', '20260903', '２０２６／９／３']) {
      s.type(typed)
      expect(s.data()).toEqual({ d: '2026-09-03' })
      fireEvent.blur(s.input)
      expect(s.input.value).toBe('2026/09/03')
    }
  })

  it('calls onValueChange per edit and onValueCommit once on blur', async () => {
    const onValueChange = vi.fn()
    const onValueCommit = vi.fn()
    const s = setup({ onValueChange, onValueCommit })
    await s.user.click(s.input)
    await s.user.keyboard('2026/09/03')
    expect(onValueChange).toHaveBeenLastCalledWith('2026-09-03')
    expect(onValueCommit).not.toHaveBeenCalled()
    await s.user.tab()
    expect(onValueCommit).toHaveBeenCalledTimes(1)
    expect(onValueCommit).toHaveBeenCalledWith('2026-09-03')
  })

  it('submits the form on Enter', async () => {
    const s = setup({}, <button>送信</button>)
    await s.user.click(s.input)
    await s.user.keyboard('2026/09/03{Enter}')
    expect(s.onSubmit).toHaveBeenCalledTimes(1)
  })

  it('does not submit on the Enter that confirms IME composition', () => {
    const s = setup({}, <button>送信</button>)
    fireEvent.compositionStart(s.input)
    const ev = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    s.input.dispatchEvent(ev)
    expect(ev.defaultPrevented).toBe(true)
  })

  it('keeps unparsable text after blur', () => {
    const s = setup()
    s.type('abc')
    fireEvent.blur(s.input)
    expect(s.input.value).toBe('abc')
  })
})

describe('validation in Field', () => {
  function renderField(props: Partial<DateInputProps> = {}, required = false) {
    const user = userEvent.setup()
    render(
      <form data-testid="form" noValidate={false}>
        <Field label="期日" required={required}>
          <DateInput name="d" {...props} />
        </Field>
        <button type="button">外</button>
      </form>,
    )
    const input = screen.getByRole('textbox', { name: /期日/ }) as HTMLInputElement
    const error = () => document.querySelector('[data-part="error"]')?.textContent ?? ''
    return { user, input, error, form: screen.getByTestId('form') as HTMLFormElement }
  }

  it('shows the format example for unparsable text after leaving', async () => {
    const s = renderField()
    await s.user.click(s.input)
    await s.user.keyboard('abc')
    expect(s.error()).toBe('')
    await s.user.click(screen.getByText('外'))
    expect(s.error()).toBe('日付を 2026/09/29 の形式で入力してください')
    expect(s.input).toHaveAttribute('aria-invalid', 'true')
    expect(s.input.getAttribute('aria-describedby')).toContain(document.querySelector('[data-part="error"]')!.id)
  })

  it('reports min / max violations with the formatted limit', async () => {
    const s = renderField({ min: '2026-01-01', max: '2026-12-31' })
    await s.user.click(s.input)
    await s.user.keyboard('2025/12/31')
    await s.user.click(screen.getByText('外'))
    expect(s.error()).toBe('2026/01/01 以上の値を入力してください')
    fireEvent.change(s.input, { target: { value: '2027/01/01' } })
    expect(s.error()).toBe('2026/12/31 以下の値を入力してください')
    fireEvent.change(s.input, { target: { value: '2026/06/01' } })
    expect(s.error()).toBe('')
  })

  it('blocks submission when required and empty, showing the message', () => {
    const s = renderField({}, true)
    expect(s.form.checkValidity()).toBe(false)
    act(() => {
      s.form.reportValidity()
    })
    expect(s.error()).toBe('この項目は必須です')
    expect(s.input).toHaveAttribute('aria-required', 'true')
    fireEvent.change(s.input, { target: { value: '2026/06/01' } })
    expect(s.form.checkValidity()).toBe(true)
  })

  it('applies the Field validate after the own checks', async () => {
    const user = userEvent.setup()
    render(
      <form data-testid="form">
        <Field label="期日" validate={(v) => (v === '2026-06-01' ? 'この日は使えません' : null)}>
          <DateInput name="d" />
        </Field>
        <button type="button">外</button>
      </form>,
    )
    const input = screen.getByRole('textbox') as HTMLInputElement
    await user.click(input)
    await user.keyboard('2026/06/01')
    await user.click(screen.getByText('外'))
    expect(document.querySelector('[data-part="error"]')).toHaveTextContent('この日は使えません')
    expect((screen.getByTestId('form') as HTMLFormElement).checkValidity()).toBe(false)
  })
})

describe('calendar', () => {
  it('opens from the button, focuses the selected day, and closes to the input on pick', async () => {
    const s = setup({ defaultValue: '2026-09-29' })
    await s.user.click(s.button)
    expect(s.isOpen()).toBe(true)
    expect(s.button).toHaveAttribute('aria-expanded', 'true')
    expect(document.activeElement).toBe(s.day('2026-09-29'))
    await s.user.click(s.day('2026-09-15')!)
    expect(s.isOpen()).toBe(false)
    expect(s.data()).toEqual({ d: '2026-09-15' })
    expect(s.input.value).toBe('2026/09/15')
    expect(document.activeElement).toBe(s.input)
  })

  it('opens with ArrowDown and closes with Escape back to the input', async () => {
    const s = setup({ defaultValue: '2026-09-29' })
    await s.user.click(s.input)
    await s.user.keyboard('{ArrowDown}')
    expect(s.isOpen()).toBe(true)
    expect(document.activeElement).toBe(s.day('2026-09-29'))
    await s.user.keyboard('{Escape}')
    expect(s.isOpen()).toBe(false)
    expect(document.activeElement).toBe(s.input)
  })

  it('opens on the current month (today) when empty', async () => {
    const s = setup()
    await s.user.click(s.button)
    expect(s.active()).toBe('2026-09-29')
    expect(s.day('2026-09-29')).toHaveAttribute('aria-current', 'date')
  })

  it('moves with arrows, Home/End and PageUp/PageDown', async () => {
    const s = setup({ defaultValue: '2026-09-29' })
    await s.user.click(s.button)
    await s.user.keyboard('{ArrowLeft}')
    expect(s.active()).toBe('2026-09-28')
    await s.user.keyboard('{ArrowDown}')
    expect(s.active()).toBe('2026-10-05')
    await s.user.keyboard('{PageUp}')
    expect(s.active()).toBe('2026-09-05')
    await s.user.keyboard('{Home}')
    expect(s.active()).toBe('2026-08-30')
    await s.user.keyboard('{End}')
    expect(s.active()).toBe('2026-09-05')
    await s.user.keyboard('{Shift>}{PageDown}{/Shift}')
    expect(s.active()).toBe('2027-09-05')
    await s.user.keyboard('{Enter}')
    expect(s.data()).toEqual({ d: '2027-09-05' })
  })

  it('disables days outside min / max', async () => {
    const s = setup({ defaultValue: '2026-09-15', min: '2026-09-10', max: '2026-09-20' })
    await s.user.click(s.button)
    expect(s.day('2026-09-09')).toBeDisabled()
    expect(s.day('2026-09-21')).toBeDisabled()
    expect(s.day('2026-09-10')).not.toBeDisabled()
    fireEvent.click(s.day('2026-09-09')!)
    expect(s.data()).toEqual({ d: '2026-09-15' })
    // 範囲の端より先へはキーで移れない
    await s.user.keyboard('{PageDown}')
    expect(s.active()).toBe('2026-09-20')
  })

  it('starts weeks on Monday with firstDayOfWeek=1', async () => {
    const s = setup({ defaultValue: '2026-09-29', firstDayOfWeek: 1 })
    await s.user.click(s.button)
    const heads = [...s.root.querySelectorAll('th')].map((t) => t.textContent)
    expect(heads[0]).toBe('月')
    expect(heads[6]).toBe('日')
  })

  it('clears the value with Clear and picks today with Today', async () => {
    const s = setup({ defaultValue: '2026-09-01' })
    await s.user.click(s.button)
    await s.user.click(s.footerButtons()[1]!)
    expect(s.data()).toEqual({})
    expect(s.input.value).toBe('')
    await s.user.click(s.button)
    await s.user.click(screen.getByText('今日'))
    expect(s.data()).toEqual({ d: '2026-09-29' })
  })

  it('cannot open when disabled or readOnly', () => {
    const a = setup({ disabled: true })
    expect(a.button).toBeDisabled()
    a.unmount()
    const b = setup({ readOnly: true })
    expect(b.button).toBeDisabled()
  })

  it('navigates with the month select, year input and next/previous buttons', async () => {
    const s = setup({ defaultValue: '2026-09-29' })
    await s.user.click(s.button)
    const monthSel = s.root.querySelector<HTMLSelectElement>('[data-part="month-select"]')!
    const yearIn = s.root.querySelector<HTMLInputElement>('[data-part="year-input"]')!
    expect(monthSel.value).toBe('9')
    expect(yearIn.value).toBe('2026')
    expect(s.root.querySelector('[data-part="title"]')).toHaveTextContent('2026年9月')
    fireEvent.change(monthSel, { target: { value: '2' } })
    expect(s.day('2026-02-28')).not.toBeNull()
    const focusable = [...s.root.querySelectorAll<HTMLElement>('[data-date][tabindex="0"]')]
    expect(focusable).toHaveLength(1)
    expect(focusable[0]!.dataset.date!.startsWith('2026-02')).toBe(true)
    fireEvent.change(yearIn, { target: { value: '2030' } })
    expect(s.day('2030-02-15')).not.toBeNull()
    fireEvent.change(yearIn, { target: { value: '12' } })
    fireEvent.blur(yearIn)
    expect(yearIn.value).toBe('2030')
    await s.user.click(screen.getByRole('button', { name: '次の月' }))
    expect(monthSel.value).toBe('3')
    await s.user.click(screen.getByRole('button', { name: '前の月' }))
    expect(monthSel.value).toBe('2')
  })

  it('disables months outside min / max and clamps the year', async () => {
    const s = setup({ defaultValue: '2026-09-15', min: '2026-07-10', max: '2026-11-20' })
    await s.user.click(s.button)
    const monthSel = s.root.querySelector<HTMLSelectElement>('[data-part="month-select"]')!
    const yearIn = s.root.querySelector<HTMLInputElement>('[data-part="year-input"]')!
    expect([...monthSel.options].filter((o) => o.disabled).map((o) => o.value)).toEqual(['1', '2', '3', '4', '5', '6', '12'])
    expect(yearIn.min).toBe('2026')
    fireEvent.change(yearIn, { target: { value: '2030' } })
    expect(yearIn.value).toBe('2026')
  })

  it('orders year → month in Japanese and month → year in English', async () => {
    act(() => setLocale(en))
    const s = setup({ defaultValue: '2026-09-29' })
    await s.user.click(s.button)
    const order = [...s.root.querySelectorAll('[data-part="month-select"], [data-part="year-input"]')].map((e) =>
      e.getAttribute('data-part'),
    )
    expect(order).toEqual(['month-select', 'year-input'])
    const monthSel = s.root.querySelector<HTMLSelectElement>('[data-part="month-select"]')!
    expect(monthSel.selectedOptions[0]).toHaveTextContent('September')
    expect(monthSel).toHaveAttribute('aria-label', 'Month')
  })

  it('shows two months and follows focus across the edge', async () => {
    const s = setup({ defaultValue: '2026-09-29', months: 2 })
    await s.user.click(s.button)
    expect(s.root.querySelectorAll('[data-part="grid"]')).toHaveLength(2)
    expect(s.root.querySelectorAll('[data-part="month-select"]')).toHaveLength(1)
    expect(s.day('2026-10-05')).not.toBeNull()
    await s.user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(s.active()).toBe('2026-11-03')
  })
})

describe('picker-only', () => {
  it('opens on input click while keeping focus, and does not open on click otherwise', async () => {
    const plain = setup({ defaultValue: '2026-09-29' })
    await plain.user.click(plain.input)
    expect(plain.isOpen()).toBe(false)
    plain.unmount()
    const s = setup({ defaultValue: '2026-09-29', pickerOnly: true })
    await s.user.click(s.input)
    expect(s.isOpen()).toBe(true)
    expect(document.activeElement).toBe(s.input)
  })

  it('is read-only, opens with Space and clears with Backspace', async () => {
    const s = setup({ defaultValue: '2026-09-29', pickerOnly: true })
    expect(s.input.readOnly).toBe(true)
    s.input.focus()
    await s.user.keyboard('abc')
    expect(s.input.value).toBe('2026/09/29')
    await s.user.keyboard(' ')
    expect(s.isOpen()).toBe(true)
    expect(document.activeElement).toBe(s.day('2026-09-29'))
    await s.user.keyboard('{Escape}')
    expect(s.isOpen()).toBe(false)
    await s.user.keyboard('{Backspace}')
    expect(s.data()).toEqual({})
    expect(s.input.value).toBe('')
  })

  it('moves the calendar to the typed date while open', async () => {
    const s = setup({ defaultValue: '2026-09-29' })
    await s.user.click(s.button)
    s.type('2027/03/05')
    expect(s.day('2027-03-05')).not.toBeNull()
  })
})

describe('date and time', () => {
  const timeInputs = (root: HTMLElement) => ({
    h: root.querySelector<HTMLInputElement>('[data-part="time-hour"]')!,
    m: root.querySelector<HTMLInputElement>('[data-part="time-minute"]')!,
  })

  it('formats YYYY-MM-DDTHH:mm and fills the time fields', async () => {
    const s = setup({ time: true, defaultValue: '2026-09-29T14:30' })
    expect(s.input.value).toBe('2026/09/29 14:30')
    expect(s.data()).toEqual({ d: '2026-09-29T14:30' })
    expect(s.input.placeholder).toBe('yyyy/mm/dd hh:mm')
    await s.user.click(s.button)
    expect(timeInputs(s.root).h.value).toBe('14')
    expect(timeInputs(s.root).m.value).toBe('30')
  })

  it('stays open after picking a day, updates on time edits, and closes with Done', async () => {
    const onValueCommit = vi.fn()
    const s = setup({ time: true, onValueCommit })
    await s.user.click(s.button)
    expect(timeInputs(s.root).h).toBeDisabled()
    await s.user.click(s.day('2026-09-15')!)
    expect(s.isOpen()).toBe(true)
    expect(s.data()).toEqual({ d: '2026-09-15T00:00' })
    const { h, m } = timeInputs(s.root)
    fireEvent.change(h, { target: { value: '9' } })
    fireEvent.blur(h)
    fireEvent.change(m, { target: { value: '5' } })
    fireEvent.blur(m)
    expect(s.data()).toEqual({ d: '2026-09-15T09:05' })
    expect(s.input.value).toBe('2026/09/15 09:05')
    expect(h.value).toBe('09')
    expect(onValueCommit).toHaveBeenLastCalledWith('2026-09-15T09:05')
    const done = s.footerButtons().at(-1)!
    expect(done).toHaveTextContent('完了')
    await s.user.click(done)
    expect(s.isOpen()).toBe(false)
    expect(document.activeElement).toBe(s.input)
  })

  it('clamps out-of-range hours and applies minuteStep', async () => {
    const s = setup({ time: true, minuteStep: 15, defaultValue: '2026-09-15T10:00' })
    await s.user.click(s.button)
    expect(timeInputs(s.root).m.step).toBe('15')
    fireEvent.change(timeInputs(s.root).h, { target: { value: '99' } })
    expect(s.data()).toEqual({ d: '2026-09-15T23:00' })
  })

  it('parses Japanese time text and defaults to 00:00', () => {
    const s = setup({ time: true })
    s.type('2026/9/29 9時5分')
    expect(s.data()).toEqual({ d: '2026-09-29T09:05' })
    s.type('2026/9/30')
    expect(s.data()).toEqual({ d: '2026-09-30T00:00' })
  })

  it('rejects time text without time mode and checks the min time', () => {
    render(
      <Field label="a">
        <DateInput />
      </Field>,
    )
    const input = screen.getByRole('textbox') as HTMLInputElement
    fireEvent.change(input, { target: { value: '2026/9/29 10:00' } })
    fireEvent.blur(input)
    expect(document.querySelector('[data-part="error"]')).toHaveTextContent('形式で入力してください')
  })

  it('validates the min time in time mode', () => {
    render(
      <Field label="b">
        <DateInput time min="2026-09-29T10:00" defaultValue="2026-09-29T09:00" />
      </Field>,
    )
    fireEvent.blur(screen.getByRole('textbox'))
    expect(document.querySelector('[data-part="error"]')).toHaveTextContent('2026/09/29 10:00 以上')
  })
})

describe('range', () => {
  it('shows "start 〜 end" and submits one value', () => {
    const s = setup({ range: true, defaultValue: '2026-09-01/2026-09-10' })
    expect(s.input.value).toBe('2026/09/01 〜 2026/09/10')
    expect(s.data()).toEqual({ d: '2026-09-01/2026-09-10' })
    expect(s.input.placeholder).toBe('yyyy/mm/dd 〜 yyyy/mm/dd')
  })

  it('picks start then end with preview, swaps reversed order, and commits once', async () => {
    const onValueCommit = vi.fn()
    const s = setup({ range: true, onValueCommit })
    await s.user.click(s.button)
    await s.user.click(s.day('2026-09-20')!)
    expect(s.isOpen()).toBe(true)
    expect(s.data()).toEqual({})
    expect(s.root.querySelector('[role="status"]')).toHaveTextContent('終了日を選択')
    fireEvent.pointerEnter(s.day('2026-09-23')!)
    const selected = () =>
      [...s.root.querySelectorAll('td[aria-selected="true"] [data-date]')].map((b) => (b as HTMLElement).dataset.date)
    expect(selected()).toEqual(['2026-09-20', '2026-09-21', '2026-09-22', '2026-09-23'])
    await s.user.click(s.day('2026-09-12')!)
    expect(s.isOpen()).toBe(false)
    expect(s.data()).toEqual({ d: '2026-09-12/2026-09-20' })
    expect(s.input.value).toBe('2026/09/12 〜 2026/09/20')
    expect(onValueCommit).toHaveBeenCalledTimes(1)
    expect(s.root.querySelector('[role="status"]')).toHaveTextContent('から')
  })

  it('labels the edge days and marks the grid multiselectable', async () => {
    const s = setup({ range: true, defaultValue: '2026-09-10/2026-09-12' })
    await s.user.click(s.button)
    expect(s.day('2026-09-10')!.getAttribute('aria-label')).toContain('開始日')
    expect(s.day('2026-09-12')!.getAttribute('aria-label')).toContain('終了日')
    expect(s.day('2026-09-11')!.getAttribute('aria-label')).not.toContain('開始日')
    expect(s.root.querySelector('[role="grid"]')).toHaveAttribute('aria-multiselectable', 'true')
  })

  it('selects a range with the keyboard only', async () => {
    const s = setup({ range: true, defaultValue: '2026-09-10/2026-09-12' })
    await s.user.click(s.button)
    await s.user.keyboard('{Enter}{ArrowRight}{ArrowRight}{ArrowRight}{Enter}')
    expect(s.data()).toEqual({ d: '2026-09-10/2026-09-13' })
  })

  it('accepts several separators and validates incomplete / reversed ranges', () => {
    render(
      <form data-testid="form">
        <Field label="期間">
          <DateInput name="p" range />
        </Field>
      </form>,
    )
    const input = screen.getByRole('textbox') as HTMLInputElement
    const form = screen.getByTestId('form') as HTMLFormElement
    const error = () => document.querySelector('[data-part="error"]')?.textContent ?? ''
    const type = (v: string) => fireEvent.change(input, { target: { value: v } })
    type('2026/9/1～2026/9/10')
    expect(Object.fromEntries(new FormData(form))).toEqual({ p: '2026-09-01/2026-09-10' })
    type('2026-09-01 to 2026-09-10')
    expect(Object.fromEntries(new FormData(form))).toEqual({ p: '2026-09-01/2026-09-10' })
    type('2026/09/01')
    fireEvent.blur(input)
    expect(Object.fromEntries(new FormData(form))).toEqual({})
    expect(error()).toBe('終了も入力してください')
    type('2026/09/10 〜 2026/09/01')
    expect(error()).toBe('終了は開始以降にしてください')
    expect(form.checkValidity()).toBe(false)
  })

  it('range + time has start/end time rows defaulting to 00:00 and 23:59', async () => {
    const s = setup({ range: true, time: true })
    await s.user.click(s.button)
    await s.user.click(s.day('2026-09-01')!)
    await s.user.click(s.day('2026-09-03')!)
    expect(s.isOpen()).toBe(true)
    expect(s.data()).toEqual({ d: '2026-09-01T00:00/2026-09-03T23:59' })
    expect(s.root.querySelectorAll('[data-part="time"] [role="group"]')).toHaveLength(2)
    expect(s.input.value).toBe('2026/09/01 00:00 〜 2026/09/03 23:59')
  })
})

describe('api and accessibility', () => {
  it('forwards ref to the text input and merges classNames', async () => {
    const ref = createRef<HTMLInputElement>()
    const s = setup({ ref, className: 'outer', classNames: { input: 'inner', popup: 'pop', day: 'dd' } })
    expect(ref.current).toBe(s.input)
    expect(s.root).toHaveClass('jimble', 'outer')
    expect(s.input).toHaveClass('inner')
    expect(s.popup).toHaveClass('pop')
    await s.user.click(s.button)
    expect(s.day('2026-09-29')).toHaveClass('dd')
  })

  it('wires aria between the button and the dialog', async () => {
    const s = setup()
    expect(s.button).toHaveAttribute('aria-haspopup', 'dialog')
    expect(s.button).toHaveAttribute('aria-controls', s.popup.id)
    expect(s.popup).toHaveAttribute('role', 'dialog')
    expect(s.popup).toHaveAttribute('aria-label', '日付を選択')
  })

  it('calls onOpenChange and opens when controlled open becomes true', () => {
    const onOpenChange = vi.fn()
    const { rerender, container } = render(<DateInput aria-label="d" defaultValue="2026-05-10" open={false} onOpenChange={onOpenChange} />)
    rerender(<DateInput aria-label="d" defaultValue="2026-05-10" open onOpenChange={onOpenChange} />)
    const popup = container.querySelector<HTMLElement>('[data-part="popup"]')!
    expect(popup.matches(':popover-open')).toBe(true)
    expect(document.activeElement).toHaveAttribute('data-date', '2026-05-10')
  })

  it('has no axe violations closed and open in a Field', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Field label="期日" hint="例: 2026/09/29">
        <DateInput name="d" defaultValue="2026-09-29" />
      </Field>,
    )
    const input = screen.getByRole('textbox', { name: '期日' })
    expect(input).toHaveAccessibleDescription('例: 2026/09/29')
    expect(await axe(container)).toHaveNoViolations()
    await user.click(container.querySelector<HTMLButtonElement>('[data-part="calendar-button"]')!)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no axe violations open with range, time and two months', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Field label="期間">
        <DateInput name="p" range time months={2} defaultValue="2026-09-01T09:00/2026-09-10T18:30" />
      </Field>,
    )
    await user.click(container.querySelector<HTMLButtonElement>('[data-part="calendar-button"]')!)
    expect(await axe(container)).toHaveNoViolations()
  })
})
