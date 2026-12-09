import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Checkbox } from './Checkbox'
import { TestField } from './field-harness.test.helper'

const data = (form: HTMLFormElement) => Object.fromEntries(new FormData(form))

describe('Checkbox', () => {
  it('renders a native checkbox labelled by its children', () => {
    // Arrange / Act
    const { container } = render(<Checkbox>同意する</Checkbox>)
    // Assert
    const box = screen.getByRole('checkbox', { name: '同意する' })
    expect(box).not.toBeChecked()
    const root = container.querySelector('[data-jimble="checkbox"]')!
    expect(root.tagName).toBe('LABEL')
    expect(root).toHaveClass('jimble')
    expect(box).toHaveAttribute('data-part', 'control')
  })

  it('toggles on click and label click, calling onChange with the new state', async () => {
    const onChange = vi.fn()
    const { container } = render(<Checkbox onChange={onChange}>同意する</Checkbox>)
    const box = screen.getByRole('checkbox')
    await userEvent.click(box)
    expect(box).toBeChecked()
    expect(onChange).toHaveBeenLastCalledWith(true, expect.anything())
    await userEvent.click(container.querySelector('[data-part="label"]')!)
    expect(box).not.toBeChecked()
    expect(onChange).toHaveBeenLastCalledWith(false, expect.anything())
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('toggles with Space', async () => {
    render(<Checkbox>x</Checkbox>)
    const box = screen.getByRole('checkbox')
    box.focus()
    await userEvent.keyboard(' ')
    expect(box).toBeChecked()
    await userEvent.keyboard(' ')
    expect(box).not.toBeChecked()
  })

  it('reflects state on the root via data attributes', async () => {
    const { container } = render(<Checkbox defaultChecked>x</Checkbox>)
    const root = container.querySelector('[data-jimble="checkbox"]')!
    expect(root).toHaveAttribute('data-checked')
    await userEvent.click(screen.getByRole('checkbox'))
    expect(root).not.toHaveAttribute('data-checked')
  })

  it('is controlled by checked', async () => {
    function Controlled() {
      const [checked, setChecked] = useState(false)
      return (
        <>
          <Checkbox checked={checked} onChange={setChecked}>
            x
          </Checkbox>
          <span data-testid="state">{String(checked)}</span>
        </>
      )
    }
    render(<Controlled />)
    await userEvent.click(screen.getByRole('checkbox'))
    expect(screen.getByRole('checkbox')).toBeChecked()
    expect(screen.getByTestId('state')).toHaveTextContent('true')
  })

  it('stays unchanged when controlled without updating state', async () => {
    const onChange = vi.fn()
    render(
      <Checkbox checked={false} onChange={onChange}>
        x
      </Checkbox>,
    )
    await userEvent.click(screen.getByRole('checkbox'))
    expect(onChange).toHaveBeenCalledWith(true, expect.anything())
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  it('submits value (default "on") only when checked', async () => {
    render(
      <form data-testid="form">
        <Checkbox name="a">同意</Checkbox>
        <Checkbox name="b" value="yes" defaultChecked>
          はい
        </Checkbox>
      </form>,
    )
    const form = screen.getByTestId('form') as HTMLFormElement
    expect(data(form)).toEqual({ b: 'yes' })
    await userEvent.click(screen.getByRole('checkbox', { name: '同意' }))
    expect(data(form)).toEqual({ a: 'on', b: 'yes' })
    await userEvent.click(screen.getByRole('checkbox', { name: 'はい' }))
    expect(data(form)).toEqual({ a: 'on' })
  })

  it('returns to defaultChecked on form reset', async () => {
    const { container } = render(
      <form data-testid="form">
        <Checkbox name="a" defaultChecked>
          x
        </Checkbox>
      </form>,
    )
    const box = screen.getByRole('checkbox')
    await userEvent.click(box)
    expect(box).not.toBeChecked()
    ;(screen.getByTestId('form') as HTMLFormElement).reset()
    expect(box).toBeChecked()
    await waitFor(() => expect(container.querySelector('[data-jimble="checkbox"]')).toHaveAttribute('data-checked'))
  })

  it('shows indeterminate and clears it when the user toggles', async () => {
    const { container } = render(<Checkbox indeterminate>一部</Checkbox>)
    const box = screen.getByRole('checkbox') as HTMLInputElement
    expect(box.indeterminate).toBe(true)
    expect(container.querySelector('[data-jimble="checkbox"]')).toHaveAttribute('data-indeterminate')
    await userEvent.click(box)
    expect(box.indeterminate).toBe(false)
    expect(box).toBeChecked()
  })

  it('re-applies indeterminate when the prop changes', () => {
    const { rerender } = render(<Checkbox indeterminate={false}>x</Checkbox>)
    const box = screen.getByRole('checkbox') as HTMLInputElement
    expect(box.indeterminate).toBe(false)
    rerender(<Checkbox indeterminate>x</Checkbox>)
    expect(box.indeterminate).toBe(true)
  })

  it('is invalid when required and unchecked', async () => {
    render(
      <form data-testid="form">
        <Checkbox name="a" required>
          規約に同意
        </Checkbox>
      </form>,
    )
    const form = screen.getByTestId('form') as HTMLFormElement
    expect(form.checkValidity()).toBe(false)
    await userEvent.click(screen.getByRole('checkbox'))
    expect(form.checkValidity()).toBe(true)
  })

  it('is disabled natively, including inside a disabled fieldset', () => {
    render(
      <form data-testid="form">
        <Checkbox disabled>a</Checkbox>
        <fieldset disabled>
          <Checkbox name="b" defaultChecked>
            b
          </Checkbox>
        </fieldset>
      </form>,
    )
    expect(screen.getByRole('checkbox', { name: 'a' })).toBeDisabled()
    expect(screen.getByRole('checkbox', { name: 'b' })).toBeDisabled()
    expect(data(screen.getByTestId('form') as HTMLFormElement)).toEqual({})
  })

  it('applies className to the root and classNames to parts', () => {
    const { container } = render(
      <Checkbox className="root-x" classNames={{ control: 'ctl-x', label: 'lbl-x' }}>
        x
      </Checkbox>,
    )
    expect(container.querySelector('[data-jimble="checkbox"]')).toHaveClass('root-x')
    expect(screen.getByRole('checkbox')).toHaveClass('ctl-x')
    expect(container.querySelector('[data-part="label"]')).toHaveClass('lbl-x')
  })

  it('forwards ref to the native input', () => {
    const ref = createRef<HTMLInputElement>()
    render(<Checkbox ref={ref}>x</Checkbox>)
    expect(ref.current).toBe(screen.getByRole('checkbox'))
  })

  it('uses aria-label and omits the label part when there are no children', () => {
    const { container } = render(<Checkbox aria-label="行を選択" />)
    expect(screen.getByRole('checkbox', { name: '行を選択' })).toBeInTheDocument()
    expect(container.querySelector('[data-part="label"]')).toBeNull()
  })

  describe('inside a Field', () => {
    it('shows the check message after blur and clears it once checked', async () => {
      render(
        <TestField label="規約" hint="必ずお読みください" required>
          <Checkbox name="agree">同意する</Checkbox>
        </TestField>,
      )
      const box = screen.getByRole('checkbox')
      expect(box).toBeRequired()
      expect(box).toHaveAttribute('aria-describedby', 'tf-hint')
      expect(screen.queryByRole('alert')).toBeNull()
      box.focus()
      box.blur()
      expect(await screen.findByRole('alert')).toHaveTextContent('チェックしてください')
      expect(box).toHaveAttribute('aria-invalid', 'true')
      expect(box.getAttribute('aria-describedby')).toContain('tf-error')
      await userEvent.click(box)
      await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
      expect(box).not.toHaveAttribute('aria-invalid')
    })

    it('shows the message when the form submit is attempted', async () => {
      render(
        <form data-testid="form">
          <TestField label="規約" required>
            <Checkbox name="agree">同意する</Checkbox>
          </TestField>
        </form>,
      )
      ;(screen.getByTestId('form') as HTMLFormElement).reportValidity()
      expect(await screen.findByRole('alert')).toHaveTextContent('チェックしてください')
    })

    it('runs the Field validator with the boolean value before any interaction', async () => {
      const validate = vi.fn((v: unknown) => (v === true ? 'オフにしてください' : ''))
      render(
        <form data-testid="form">
          <TestField label="x" validate={validate}>
            <Checkbox name="a" defaultChecked>
              x
            </Checkbox>
          </TestField>
        </form>,
      )
      await waitFor(() => expect(validate).toHaveBeenCalledWith(true))
      expect((screen.getByTestId('form') as HTMLFormElement).checkValidity()).toBe(false)
      await userEvent.click(screen.getByRole('checkbox'))
      expect(validate).toHaveBeenLastCalledWith(false)
      expect((screen.getByTestId('form') as HTMLFormElement).checkValidity()).toBe(true)
    })
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <Checkbox>同意する</Checkbox>
        <Checkbox defaultChecked>チェック済み</Checkbox>
        <Checkbox indeterminate>すべて選択</Checkbox>
        <Checkbox disabled>無効</Checkbox>
        <Checkbox aria-label="行を選択" />
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
