import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Field } from '../field/Field'
import { Textarea } from './Textarea'

describe('Textarea', () => {
  it('renders a native textarea with 3 rows by default inside a wrapper root', () => {
    const { container } = render(<Textarea aria-label="コメント" className="extra" />)
    const textarea = screen.getByRole('textbox', { name: 'コメント' })
    expect(textarea.tagName).toBe('TEXTAREA')
    expect(textarea).toHaveAttribute('rows', '3')
    expect(container.firstElementChild).toHaveAttribute('data-jimble', 'textarea')
    expect(container.firstElementChild).toHaveClass('jimble', 'extra')
  })

  it('submits its value and resets to defaultValue', async () => {
    render(
      <form data-testid="form">
        <Textarea aria-label="メモ" name="m" defaultValue="初期" />
      </form>,
    )
    const form = screen.getByTestId('form') as HTMLFormElement
    await userEvent.type(screen.getByRole('textbox'), '追記')
    expect(Object.fromEntries(new FormData(form))).toEqual({ m: '初期追記' })
    form.reset()
    expect(screen.getByRole('textbox')).toHaveValue('初期')
  })

  it('inserts a newline on Enter and does not submit the form', async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Textarea aria-label="メモ" />
      </form>,
    )
    await userEvent.type(screen.getByRole('textbox'), 'a{Enter}b')
    expect(screen.getByRole('textbox')).toHaveValue('a\nb')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('works controlled with onValueChange', async () => {
    function Controlled() {
      const [value, setValue] = useState('')
      return <Textarea aria-label="メモ" value={value} onValueChange={setValue} />
    }
    render(<Controlled />)
    await userEvent.type(screen.getByRole('textbox'), 'xy')
    expect(screen.getByRole('textbox')).toHaveValue('xy')
  })

  it('limits input with maxLength', async () => {
    render(<Textarea aria-label="メモ" maxLength={3} />)
    await userEvent.type(screen.getByRole('textbox'), 'abcdef')
    expect(screen.getByRole('textbox')).toHaveValue('abc')
  })

  it('uses field-sizing classes and disables resize when autosize', () => {
    render(<Textarea aria-label="メモ" autosize rows={2} />)
    const textarea = screen.getByRole('textbox')
    expect(textarea.className).toContain('jb:[field-sizing:content]')
    expect(textarea.className).toContain('jb:resize-none')
    expect(textarea).toHaveAttribute('rows', '2')
  })

  it('shows the required message from the dictionary after blur inside Field', async () => {
    render(
      <Field label="コメント" required>
        <Textarea />
      </Field>,
    )
    const textarea = screen.getByRole('textbox', { name: 'コメント' })
    expect(textarea).toBeRequired()
    await userEvent.click(textarea)
    await userEvent.tab()
    expect(screen.getByText('この項目は必須です')).toBeInTheDocument()
    expect(textarea).toHaveAttribute('aria-invalid', 'true')
  })

  it('applies classNames and forwards ref', () => {
    const ref = createRef<HTMLTextAreaElement>()
    const { container } = render(<Textarea aria-label="メモ" ref={ref} classNames={{ base: 'b', input: 'i' }} />)
    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement)
    expect(container.firstElementChild).toHaveClass('b')
    expect(ref.current).toHaveClass('i')
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <Field label="コメント" hint="Enter は改行です">
        <Textarea placeholder="ご意見をどうぞ" />
      </Field>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
