import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Input } from './Input'

const formData = (form: HTMLFormElement) => Object.fromEntries(new FormData(form))

describe('Input', () => {
  it('renders a native input inside a wrapper root', () => {
    // Arrange / Act
    const { container } = render(<Input aria-label="名前" className="extra" />)
    // Assert
    const input = screen.getByRole('textbox', { name: '名前' })
    const root = container.firstElementChild!
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveAttribute('data-part', 'input')
    expect(root).toHaveAttribute('data-jimble', 'input')
    expect(root).toHaveAttribute('data-part', 'base')
    expect(root).toHaveClass('jimble', 'extra')
  })

  it('works uncontrolled with defaultValue and reports values via onChange and onValueChange', async () => {
    const onChange = vi.fn()
    const onValueChange = vi.fn()
    render(<Input aria-label="名前" defaultValue="山" onChange={onChange} onValueChange={onValueChange} />)
    const input = screen.getByRole('textbox')
    await userEvent.type(input, '田')
    expect(input).toHaveValue('山田')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0]![0].target).toBe(input)
    expect(onValueChange).toHaveBeenLastCalledWith('山田', expect.anything())
  })

  it('works controlled with value and onValueChange', async () => {
    function Controlled() {
      const [value, setValue] = useState('a')
      return (
        <>
          <Input aria-label="入力" value={value} onValueChange={(v) => setValue(v.toUpperCase())} />
          <output>{value}</output>
        </>
      )
    }
    render(<Controlled />)
    await userEvent.type(screen.getByRole('textbox'), 'b')
    expect(screen.getByRole('textbox')).toHaveValue('AB')
    expect(screen.getByRole('status')).toHaveTextContent('AB')
  })

  it('submits its value with the form under name and resets to defaultValue', async () => {
    render(
      <form data-testid="form">
        <Input aria-label="名前" name="name" defaultValue="山田" />
        <Input aria-label="名なし" />
      </form>,
    )
    const form = screen.getByTestId('form') as HTMLFormElement
    await userEvent.type(screen.getByRole('textbox', { name: '名前' }), '太郎')
    expect(formData(form)).toEqual({ name: '山田太郎' })
    form.reset()
    expect(screen.getByRole('textbox', { name: '名前' })).toHaveValue('山田')
  })

  it('is excluded from submission inside a disabled fieldset', () => {
    render(
      <form data-testid="form">
        <fieldset disabled>
          <Input aria-label="名前" name="name" defaultValue="x" />
        </fieldset>
      </form>,
    )
    expect(formData(screen.getByTestId('form') as HTMLFormElement)).toEqual({})
    expect(screen.getByRole('textbox')).toBeDisabled()
  })

  it('supports disabled and readOnly with data attributes on the root', () => {
    const { container } = render(
      <>
        <Input aria-label="無効" disabled />
        <Input aria-label="読み取り専用" readOnly defaultValue="x" />
      </>,
    )
    const [a, b] = [...container.querySelectorAll('[data-jimble="input"]')]
    expect(screen.getByRole('textbox', { name: '無効' })).toBeDisabled()
    expect(a).toHaveAttribute('data-disabled')
    expect(screen.getByRole('textbox', { name: '読み取り専用' })).toHaveAttribute('readonly')
    expect(b).toHaveAttribute('data-readonly')
  })

  it('passes type and constraint attributes to the native input', () => {
    render(<Input aria-label="数量" type="number" min={0} max={99} step={1} />)
    const input = screen.getByRole('spinbutton', { name: '数量' })
    expect(input).toHaveAttribute('min', '0')
    expect(input).toHaveAttribute('max', '99')
  })

  it('renders prefix and suffix only when given and applies classNames', () => {
    const { container, rerender } = render(<Input aria-label="金額" />)
    expect(container.querySelector('[data-part="prefix"]')).toBeNull()
    rerender(
      <Input
        aria-label="金額"
        prefix={<span>¥</span>}
        suffix="円"
        classNames={{ base: 'b', input: 'i', prefix: 'p', suffix: 's' }}
      />,
    )
    expect(container.querySelector('[data-part="prefix"]')).toHaveTextContent('¥')
    expect(container.querySelector('[data-part="prefix"]')).toHaveClass('p')
    expect(container.querySelector('[data-part="suffix"]')).toHaveTextContent('円')
    expect(container.querySelector('[data-part="suffix"]')).toHaveClass('s')
    expect(container.querySelector('[data-part="base"]')).toHaveClass('b')
    expect(screen.getByRole('textbox')).toHaveClass('i')
  })

  it('applies the size variant classes', () => {
    const { container } = render(<Input aria-label="大" size="lg" />)
    expect(container.firstElementChild!.className).toContain('jb:text-base')
  })

  it('is associated with an outer <label htmlFor>', async () => {
    render(
      <>
        <label htmlFor="email">メール</label>
        <Input id="email" type="email" />
      </>,
    )
    await userEvent.click(screen.getByText('メール'))
    expect(screen.getByRole('textbox', { name: 'メール' })).toHaveFocus()
  })

  it('marks invalid with aria-invalid and data-invalid when invalid is set', () => {
    const { container } = render(<Input aria-label="名前" invalid />)
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true')
    expect(container.firstElementChild).toHaveAttribute('data-invalid')
  })

  it('forwards ref to the native input', () => {
    const ref = createRef<HTMLInputElement>()
    render(<Input aria-label="名前" ref={ref} />)
    expect(ref.current).toBeInstanceOf(HTMLInputElement)
  })

  describe('Enter and IME', () => {
    it('submits the form on Enter (native implicit submission)', async () => {
      const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
      render(
        <form onSubmit={onSubmit}>
          <Input aria-label="検索" />
        </form>,
      )
      await userEvent.type(screen.getByRole('textbox'), 'abc{Enter}')
      expect(onSubmit).toHaveBeenCalledTimes(1)
    })

    it('prevents the default of Enter while composing (IME)', () => {
      render(<Input aria-label="検索" />)
      const input = screen.getByRole('textbox')
      fireEvent.compositionStart(input)
      const composing = fireEvent.keyDown(input, { key: 'Enter' })
      expect(composing).toBe(false) // preventDefault された
    })

    it('prevents the default of Enter with keyCode 229 (Safari after compositionend)', () => {
      render(<Input aria-label="検索" />)
      const notPrevented = fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter', keyCode: 229 })
      expect(notPrevented).toBe(false)
    })

    it('does not prevent a plain Enter', () => {
      render(<Input aria-label="検索" />)
      expect(fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' })).toBe(true)
    })
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <Input aria-label="メール" type="email" placeholder="taro@example.com" />
        <Input aria-label="金額" prefix={<span aria-hidden="true">¥</span>} suffix="円" />
        <Input aria-label="無効" disabled defaultValue="x" />
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
