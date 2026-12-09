import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { setLocale } from '../../i18n'
import ja from '../../i18n/messages'
import { Button } from '../button/Button'
import { Checkbox } from '../checkbox/Checkbox'
import { Input } from '../input/Input'
import { Radio } from '../radio-group/Radio'
import { RadioGroup } from '../radio-group/RadioGroup'
import { Switch } from '../switch/Switch'
import { Field } from './Field'

const describedIds = (el: HTMLElement) => (el.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean)

describe('Field', () => {
  it('associates the label with the control via htmlFor and focuses it on click', async () => {
    render(
      <Field label="お名前">
        <Input name="name" />
      </Field>,
    )
    const input = screen.getByRole('textbox', { name: 'お名前' })
    await userEvent.click(screen.getByText('お名前'))
    expect(input).toHaveFocus()
    expect(screen.getByText('お名前').tagName).toBe('LABEL')
  })

  it('links the hint via aria-describedby and does not hide visible texts', () => {
    render(
      <Field label="メールアドレス" hint="社用アドレスを入力してください">
        <Input type="email" />
      </Field>,
    )
    const input = screen.getByRole('textbox')
    const hint = screen.getByText('社用アドレスを入力してください')
    expect(describedIds(input)).toContain(hint.id)
    expect(hint).not.toHaveAttribute('aria-hidden')
    expect(input).toHaveAccessibleDescription('社用アドレスを入力してください')
  })

  it('keeps a user aria-describedby and appends the field ids', () => {
    render(
      <>
        <p id="extra">補足</p>
        <Field label="名前" hint="ヒント">
          <Input aria-describedby="extra" />
        </Field>
      </>,
    )
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription('補足 ヒント')
  })

  it('shows an explicit error, marks the control invalid and links it', () => {
    render(
      <Field label="ユーザー名" error="このユーザー名はすでに使われています">
        <Input name="username" defaultValue="taro" />
      </Field>,
    )
    const input = screen.getByRole('textbox')
    const error = screen.getByText('このユーザー名はすでに使われています')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(describedIds(input)).toContain(error.id)
  })

  it('shows the required marker and makes the control required', () => {
    render(
      <Field label="お名前" required>
        <Input />
      </Field>,
    )
    expect(screen.getByRole('textbox')).toBeRequired()
    const marker = screen.getByText('必須')
    expect(marker).toHaveAttribute('data-part', 'required')
    expect(marker).toHaveAttribute('aria-hidden', 'true')
  })

  it('shows the validation message only after the control is blurred', async () => {
    render(
      <Field label="お名前" required>
        <Input />
      </Field>,
    )
    const input = screen.getByRole('textbox')
    expect(screen.queryByText('この項目は必須です')).toBeNull()
    expect(input).not.toHaveAttribute('aria-invalid')
    await userEvent.click(input)
    await userEvent.tab()
    const error = screen.getByText('この項目は必須です')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(describedIds(input)).toContain(error.id)
    await userEvent.type(input, '山田')
    expect(screen.queryByText('この項目は必須です')).toBeNull()
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('translates validation messages with the current locale', async () => {
    render(
      <Field label="メール">
        <Input type="email" />
      </Field>,
    )
    const input = screen.getByRole('textbox')
    await userEvent.type(input, 'abc')
    await userEvent.tab()
    expect(screen.getByText('メールアドレスの形式で入力してください')).toBeInTheDocument()
    setLocale({ ...ja, 'validation.typeMismatch.email': 'Enter an email address.' })
    await userEvent.type(input, 'd')
    expect(screen.getByText('Enter an email address.')).toBeInTheDocument()
    setLocale(ja)
  })

  it('shows errors on submit attempt instead of the browser bubble and blocks submission', async () => {
    let submitted: Record<string, FormDataEntryValue> = {}
    const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      submitted = Object.fromEntries(new FormData(e.currentTarget))
    })
    render(
      <form onSubmit={onSubmit}>
        <Field label="お名前" required>
          <Input name="name" />
        </Field>
        <Button type="submit">送信</Button>
      </form>,
    )
    await userEvent.click(screen.getByRole('button', { name: '送信' }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('この項目は必須です')).toBeInTheDocument()
    await userEvent.type(screen.getByRole('textbox'), '山田')
    await userEvent.click(screen.getByRole('button', { name: '送信' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(submitted).toEqual({ name: '山田' })
  })

  describe('validate', () => {
    const corporate = (value: unknown) =>
      !value ? '必須です。' : String(value).endsWith('@example.com') ? null : '社用アドレスを入力してください。'

    it('runs initially and blocks submission, but shows the error only after blur', async () => {
      const validate = vi.fn(corporate)
      const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
      render(
        <form onSubmit={onSubmit} data-testid="form">
          <Field label="メール" validate={validate}>
            <Input name="email" />
          </Field>
        </form>,
      )
      expect(validate).toHaveBeenCalledWith('')
      const input = screen.getByRole('textbox') as HTMLInputElement
      expect(input.validity.valid).toBe(false)
      expect(screen.queryByText('必須です。')).toBeNull()
      await userEvent.type(input, 'a@other.com')
      await userEvent.tab()
      expect(screen.getByText('社用アドレスを入力してください。')).toBeInTheDocument()
      await userEvent.clear(input)
      await userEvent.type(input, 'a@example.com')
      expect(input.validity.valid).toBe(true)
      expect(screen.queryByText('社用アドレスを入力してください。')).toBeNull()
    })

    it('treats null, undefined, empty string and false as valid', async () => {
      const results = [null, undefined, '', false] as const
      for (const result of results) {
        const { unmount } = render(
          <Field label="x" validate={() => result}>
            <Input />
          </Field>,
        )
        expect((screen.getByRole('textbox') as HTMLInputElement).validity.valid).toBe(true)
        unmount()
      }
    })

    it('shows the failure message when validate throws', async () => {
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      render(
        <Field
          label="x"
          validate={() => {
            throw new Error('boom')
          }}
        >
          <Input />
        </Field>,
      )
      await userEvent.click(screen.getByRole('textbox'))
      await userEvent.tab()
      expect(screen.getByText('検証できませんでした')).toBeInTheDocument()
      spy.mockRestore()
    })

    it('re-validates when validate is replaced, and clears when removed', async () => {
      function Switcher() {
        const [strict, setStrict] = useState(false)
        return (
          <>
            <Field label="x" validate={strict ? () => 'だめ' : undefined}>
              <Input />
            </Field>
            <button type="button" onClick={() => setStrict((s) => !s)}>
              切替
            </button>
          </>
        )
      }
      render(<Switcher />)
      const input = screen.getByRole('textbox') as HTMLInputElement
      expect(input.validity.valid).toBe(true)
      await userEvent.click(screen.getByRole('button'))
      expect(input.validity.valid).toBe(false)
      await userEvent.click(screen.getByRole('button'))
      expect(input.validity.valid).toBe(true)
    })

    it('re-validates when a controlled value changes programmatically', async () => {
      function Kana() {
        const [kana, setKana] = useState('')
        return (
          <>
            <Field label="フリガナ" validate={(v) => (v ? null : 'フリガナを入力してください。')}>
              <Input value={kana} onValueChange={setKana} />
            </Field>
            <button type="button" onClick={() => setKana('ヤマダ')}>
              自動入力
            </button>
          </>
        )
      }
      render(<Kana />)
      const input = screen.getByRole('textbox', { name: 'フリガナ' }) as HTMLInputElement
      await userEvent.click(input)
      await userEvent.tab()
      expect(screen.getByText('フリガナを入力してください。')).toBeInTheDocument()
      await userEvent.click(screen.getByRole('button'))
      expect(input.validity.valid).toBe(true)
      expect(screen.queryByText('フリガナを入力してください。')).toBeNull()
    })
  })

  describe('multiple controls', () => {
    it('labels the first control, names each by label + aria-label, and shows the first error in order', async () => {
      render(
        <Field label="氏名" validate={(v) => (v ? null : '入力してください。')}>
          <Input aria-label="姓" name="last" />
          <Input aria-label="名" name="first" />
        </Field>,
      )
      const last = screen.getByRole('textbox', { name: '氏名 姓' })
      const first = screen.getByRole('textbox', { name: '氏名 名' })
      expect(screen.getByText('氏名')).toHaveAttribute('for', last.id)
      await userEvent.type(last, '山田')
      await userEvent.click(first)
      await userEvent.tab()
      expect(screen.getByText('入力してください。')).toBeInTheDocument()
      expect(last).not.toHaveAttribute('aria-invalid')
      expect(first).toHaveAttribute('aria-invalid', 'true')
    })
  })

  it('applies classNames to parts and forwards ref and rest props to the root', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Field
        ref={ref}
        data-testid="field"
        className="root"
        label="L"
        hint="H"
        error="E"
        required
        classNames={{ base: 'b', label: 'l', required: 'r', hint: 'h', error: 'e' }}
      >
        <Input />
      </Field>,
    )
    const root = container.firstElementChild!
    expect(ref.current).toBe(root)
    expect(root).toHaveAttribute('data-jimble', 'field')
    expect(root).toHaveClass('jimble', 'root', 'b')
    expect(root.querySelector('[data-part="label"]')).toHaveClass('l')
    expect(root.querySelector('[data-part="required"]')).toHaveClass('r')
    expect(root.querySelector('[data-part="hint"]')).toHaveClass('h')
    expect(root.querySelector('[data-part="error"]')).toHaveClass('e')
  })

  it('has no axe violations, also while showing an error', async () => {
    const { container } = render(
      <form>
        <Field label="お名前" hint="フルネーム" required>
          <Input name="name" />
        </Field>
        <Field label="ユーザー名" error="使われています">
          <Input name="user" />
        </Field>
        <Field label="氏名">
          <Input aria-label="姓" />
          <Input aria-label="名" />
        </Field>
      </form>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('Field: replacing validate re-validates toggles and radios', () => {
  const rerenderWith = (makeControl: () => React.ReactNode, getEl: () => HTMLInputElement) => {
    const { rerender } = render(<Field label="同意" validate={() => null}>{makeControl()}</Field>)
    expect(getEl().validationMessage).toBe('')
    rerender(<Field label="同意" validate={() => '同意が必要です'}>{makeControl()}</Field>)
    expect(getEl().validationMessage).toBe('同意が必要です')
  }

  it('Checkbox', () => {
    rerenderWith(() => <Checkbox name="agree">同意する</Checkbox>, () => screen.getByRole('checkbox') as HTMLInputElement)
  })

  it('Switch', () => {
    rerenderWith(() => <Switch name="on">通知</Switch>, () => screen.getByRole('switch') as HTMLInputElement)
  })

  it('RadioGroup', () => {
    rerenderWith(
      () => (
        <RadioGroup name="plan">
          <Radio value="a">A</Radio>
          <Radio value="b">B</Radio>
        </RadioGroup>
      ),
      () => screen.getAllByRole('radio')[0] as HTMLInputElement,
    )
  })
})
