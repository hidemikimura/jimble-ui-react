import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { TestField } from '../checkbox/field-harness.test.helper'
import { Switch } from './Switch'

const data = (form: HTMLFormElement) => Object.fromEntries(new FormData(form))

describe('Switch', () => {
  it('renders a native checkbox with role="switch"', () => {
    const { container } = render(<Switch>通知を受け取る</Switch>)
    const sw = screen.getByRole('switch', { name: '通知を受け取る' })
    expect(sw).toHaveAttribute('type', 'checkbox')
    expect(sw).not.toBeChecked()
    expect(container.querySelector('[data-jimble="switch"]')).toHaveClass('jimble')
    expect(container.querySelector('[data-part="track"]')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('[data-part="thumb"]')).toHaveAttribute('aria-hidden', 'true')
  })

  it('toggles on label click and with Space, submitting only when on', async () => {
    const onChange = vi.fn()
    const { container } = render(
      <form data-testid="form">
        <Switch name="notify" onChange={onChange}>
          通知
        </Switch>
      </form>,
    )
    const form = screen.getByTestId('form') as HTMLFormElement
    const sw = screen.getByRole('switch')
    expect(data(form)).toEqual({})
    await userEvent.click(container.querySelector('[data-part="label"]')!)
    expect(sw).toBeChecked()
    expect(onChange).toHaveBeenLastCalledWith(true, expect.anything())
    expect(data(form)).toEqual({ notify: 'on' })
    sw.focus()
    await userEvent.keyboard(' ')
    expect(sw).not.toBeChecked()
    expect(onChange).toHaveBeenLastCalledWith(false, expect.anything())
  })

  it('is controlled by checked', async () => {
    function Controlled() {
      const [on, setOn] = useState(true)
      return (
        <Switch checked={on} onChange={setOn}>
          x
        </Switch>
      )
    }
    const { container } = render(<Controlled />)
    const sw = screen.getByRole('switch')
    expect(sw).toBeChecked()
    expect(container.querySelector('[data-jimble="switch"]')).toHaveAttribute('data-checked')
    await userEvent.click(sw)
    expect(sw).not.toBeChecked()
    expect(container.querySelector('[data-jimble="switch"]')).not.toHaveAttribute('data-checked')
  })

  it('returns to defaultChecked on form reset', async () => {
    const { container } = render(
      <form data-testid="form">
        <Switch name="a" defaultChecked>
          x
        </Switch>
      </form>,
    )
    const sw = screen.getByRole('switch')
    await userEvent.click(sw)
    expect(sw).not.toBeChecked()
    ;(screen.getByTestId('form') as HTMLFormElement).reset()
    expect(sw).toBeChecked()
    await waitFor(() => expect(container.querySelector('[data-jimble="switch"]')).toHaveAttribute('data-checked'))
  })

  it('does not toggle when disabled', async () => {
    const onChange = vi.fn()
    render(
      <Switch disabled onChange={onChange}>
        x
      </Switch>,
    )
    await userEvent.click(screen.getByRole('switch'))
    expect(screen.getByRole('switch')).toBeDisabled()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('shows the check message in a Field after blur', async () => {
    render(
      <TestField label="通知" required>
        <Switch name="n">通知を受け取る</Switch>
      </TestField>,
    )
    const sw = screen.getByRole('switch')
    sw.focus()
    sw.blur()
    expect(await screen.findByRole('alert')).toHaveTextContent('チェックしてください')
    expect(sw).toHaveAttribute('aria-invalid', 'true')
    expect(document.querySelector('[data-jimble="switch"]')).toHaveAttribute('data-invalid')
  })

  it('applies className to the root and classNames to parts', () => {
    const { container } = render(
      <Switch className="root-x" classNames={{ track: 'track-x', thumb: 'thumb-x', label: 'lbl-x' }}>
        x
      </Switch>,
    )
    expect(container.querySelector('[data-jimble="switch"]')).toHaveClass('root-x')
    expect(container.querySelector('[data-part="track"]')).toHaveClass('track-x')
    expect(container.querySelector('[data-part="thumb"]')).toHaveClass('thumb-x')
    expect(container.querySelector('[data-part="label"]')).toHaveClass('lbl-x')
  })

  it('forwards ref to the native input', () => {
    const ref = createRef<HTMLInputElement>()
    render(<Switch ref={ref}>x</Switch>)
    expect(ref.current).toBe(screen.getByRole('switch'))
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <Switch>通知</Switch>
        <Switch defaultChecked>オン</Switch>
        <Switch disabled>無効</Switch>
        <Switch aria-label="ダークモード" />
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
