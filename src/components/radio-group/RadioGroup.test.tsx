import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { TestField } from '../checkbox/field-harness.test.helper'
import { Radio } from './Radio'
import { RadioGroup, type RadioGroupProps } from './RadioGroup'

const data = (form: HTMLFormElement) => Object.fromEntries(new FormData(form))

function Plans(props: Partial<RadioGroupProps>) {
  return (
    <form data-testid="form">
      <RadioGroup name="plan" aria-label="プラン" {...props}>
        <Radio value="free">無料</Radio>
        <Radio value="pro">Pro</Radio>
        <Radio value="biz" disabled>
          Business
        </Radio>
        <Radio value="ent">Enterprise</Radio>
      </RadioGroup>
    </form>
  )
}
const form = () => screen.getByTestId('form') as HTMLFormElement
const radio = (name: string) => screen.getByRole('radio', { name })

describe('RadioGroup', () => {
  it('renders a labelled radiogroup of native radios sharing a name', () => {
    render(<Plans />)
    const group = screen.getByRole('radiogroup', { name: 'プラン' })
    expect(group).toHaveAttribute('data-jimble', 'radio-group')
    expect(group).toHaveClass('jimble')
    const radios = screen.getAllByRole('radio')
    expect(radios).toHaveLength(4)
    expect(radios.every((r) => r.getAttribute('name') === 'plan')).toBe(true)
  })

  it('generates a shared name when none is given', () => {
    render(
      <RadioGroup aria-label="x">
        <Radio value="a">A</Radio>
        <Radio value="b">B</Radio>
      </RadioGroup>,
    )
    const [a, b] = screen.getAllByRole('radio')
    expect(a!.getAttribute('name')).toBeTruthy()
    expect(a!.getAttribute('name')).toBe(b!.getAttribute('name'))
  })

  it('selects on click, submits the value and calls onValueChange once per change', async () => {
    const onValueChange = vi.fn()
    render(<Plans onValueChange={onValueChange} />)
    expect(data(form())).toEqual({})
    await userEvent.click(radio('Pro'))
    expect(radio('Pro')).toBeChecked()
    expect(data(form())).toEqual({ plan: 'pro' })
    expect(onValueChange).toHaveBeenCalledWith('pro')
    await userEvent.click(radio('Pro'))
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  it('selects by clicking the label text', async () => {
    render(<Plans />)
    await userEvent.click(screen.getByText('Enterprise'))
    expect(radio('Enterprise')).toBeChecked()
  })

  it('moves and selects with arrow keys, skipping disabled radios', async () => {
    const onValueChange = vi.fn()
    render(<Plans defaultValue="pro" onValueChange={onValueChange} />)
    radio('Pro').focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(radio('Enterprise')).toBeChecked()
    expect(radio('Enterprise')).toHaveFocus()
    expect(onValueChange).toHaveBeenLastCalledWith('ent')
    await userEvent.keyboard('{ArrowUp}')
    expect(radio('Pro')).toBeChecked()
    expect(onValueChange).toHaveBeenLastCalledWith('pro')
  })

  it('selects with Space', async () => {
    render(<Plans />)
    radio('無料').focus()
    await userEvent.keyboard(' ')
    expect(radio('無料')).toBeChecked()
    expect(data(form())).toEqual({ plan: 'free' })
  })

  it('uses defaultValue as the initial value and returns to it on reset', async () => {
    render(<Plans defaultValue="ent" />)
    expect(data(form())).toEqual({ plan: 'ent' })
    await userEvent.click(radio('無料'))
    expect(data(form())).toEqual({ plan: 'free' })
    form().reset()
    expect(data(form())).toEqual({ plan: 'ent' })
    await waitFor(() =>
      expect(radio('Enterprise').closest('[data-jimble="radio"]')).toHaveAttribute('data-checked'),
    )
    expect(radio('無料').closest('[data-jimble="radio"]')).not.toHaveAttribute('data-checked')
  })

  it('is controlled by value', async () => {
    function Controlled() {
      const [value, setValue] = useState('free')
      return (
        <>
          <RadioGroup aria-label="x" value={value} onValueChange={setValue}>
            <Radio value="free">無料</Radio>
            <Radio value="pro">Pro</Radio>
          </RadioGroup>
          <button type="button" onClick={() => setValue('')}>
            クリア
          </button>
        </>
      )
    }
    render(<Controlled />)
    expect(radio('無料')).toBeChecked()
    await userEvent.click(radio('Pro'))
    expect(radio('Pro')).toBeChecked()
    await userEvent.click(screen.getByRole('button', { name: 'クリア' }))
    expect(radio('Pro')).not.toBeChecked()
    expect(radio('無料')).not.toBeChecked()
  })

  it('does not change when controlled without updating state', async () => {
    const onValueChange = vi.fn()
    render(<Plans value="free" onValueChange={onValueChange} />)
    await userEvent.click(radio('Pro'))
    expect(onValueChange).toHaveBeenCalledWith('pro')
    expect(radio('無料')).toBeChecked()
    expect(radio('Pro')).not.toBeChecked()
  })

  it('cannot select disabled radios; a disabled group disables all and submits nothing', async () => {
    const { rerender } = render(<Plans />)
    expect(radio('Business')).toBeDisabled()
    await userEvent.click(radio('Business'))
    expect(radio('Business')).not.toBeChecked()
    rerender(<Plans defaultValue="pro" disabled />)
    expect(screen.getAllByRole('radio').every((r) => (r as HTMLInputElement).disabled)).toBe(true)
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-disabled', 'true')
    expect(data(form())).toEqual({})
  })

  it('is invalid when required and nothing is selected', async () => {
    render(<Plans required />)
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-required', 'true')
    expect(form().checkValidity()).toBe(false)
    await userEvent.click(radio('Pro'))
    expect(form().checkValidity()).toBe(true)
  })

  it('sets data-orientation and data-appearance', () => {
    const { rerender } = render(<Plans orientation="horizontal" />)
    expect(screen.getByRole('radiogroup')).toHaveAttribute('data-orientation', 'horizontal')
    rerender(<Plans appearance="segmented" />)
    const group = screen.getByRole('radiogroup')
    expect(group).toHaveAttribute('data-appearance', 'segmented')
    expect(group).toHaveAttribute('data-orientation', 'horizontal')
  })

  it('renders segmented radios without the indicator and keeps native behaviour', async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <RadioGroup appearance="segmented" aria-label="表示" name="view" defaultValue="list" onValueChange={onValueChange}>
        <Radio value="list">一覧</Radio>
        <Radio value="card">カード</Radio>
      </RadioGroup>,
    )
    expect(container.querySelector('[data-part="indicator"]')).toBeNull()
    expect(container.querySelector('[data-jimble="radio"]')).toHaveAttribute('data-segmented')
    radio('一覧').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(radio('カード')).toBeChecked()
    expect(onValueChange).toHaveBeenCalledWith('card')
  })

  it('applies className and classNames to the group and radios', () => {
    const { container } = render(
      <RadioGroup aria-label="x" className="group-x" classNames={{ base: 'base-x' }}>
        <Radio value="a" className="radio-x" classNames={{ indicator: 'ind-x', label: 'lbl-x' }}>
          A
        </Radio>
      </RadioGroup>,
    )
    expect(screen.getByRole('radiogroup')).toHaveClass('group-x', 'base-x')
    expect(container.querySelector('[data-jimble="radio"]')).toHaveClass('radio-x')
    expect(radio('A')).toHaveClass('ind-x')
    expect(container.querySelector('[data-part="label"]')).toHaveClass('lbl-x')
  })

  it('forwards refs: group to the radiogroup element, radio to the native input', () => {
    const groupRef = createRef<HTMLDivElement>()
    const radioRef = createRef<HTMLInputElement>()
    render(
      <RadioGroup aria-label="x" ref={groupRef}>
        <Radio value="a" ref={radioRef}>
          A
        </Radio>
      </RadioGroup>,
    )
    expect(groupRef.current).toBe(screen.getByRole('radiogroup'))
    expect(radioRef.current).toBe(radio('A'))
  })

  it('warns when Radio is used outside a RadioGroup', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<Radio value="a">A</Radio>)
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('RadioGroup'))
    spy.mockRestore()
  })

  describe('inside a Field', () => {
    function FieldPlans({ validate }: { validate?: (v: unknown) => string }) {
      return (
        <form data-testid="form">
          <TestField label="プラン" hint="あとで変更できます" required validate={validate}>
            <RadioGroup name="plan">
              <Radio value="free">無料</Radio>
              <Radio value="pro">Pro</Radio>
            </RadioGroup>
          </TestField>
          <button type="button">次へ</button>
        </form>
      )
    }

    it('is labelled by the Field label and described by the hint', () => {
      render(<FieldPlans />)
      const group = screen.getByRole('radiogroup', { name: 'プラン' })
      expect(group).toHaveAttribute('aria-describedby', 'tf-hint')
      expect(group).toHaveAttribute('aria-required', 'true')
      expect(radio('無料')).toBeRequired()
    })

    it('does not mark touched while moving between radios, but shows the choice message after leaving', async () => {
      render(<FieldPlans />)
      radio('無料').focus()
      radio('Pro').focus()
      expect(screen.queryByRole('alert')).toBeNull()
      await userEvent.click(screen.getByRole('button', { name: '次へ' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('いずれかを選択してください')
      expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true')
      await userEvent.click(radio('Pro'))
      await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
    })

    it('shows the message when the form submit is attempted', async () => {
      render(<FieldPlans />)
      form().reportValidity()
      expect(await screen.findByRole('alert')).toHaveTextContent('いずれかを選択してください')
    })

    it('runs the Field validator with the group value', async () => {
      const validate = vi.fn((v: unknown) => (v === 'free' ? '無料プランは選べません' : ''))
      render(<FieldPlans validate={validate} />)
      await userEvent.click(radio('無料'))
      expect(validate).toHaveBeenLastCalledWith('free')
      expect(form().checkValidity()).toBe(false)
      await userEvent.click(screen.getByRole('button', { name: '次へ' }))
      expect(await screen.findByRole('alert')).toHaveTextContent('無料プランは選べません')
      await userEvent.click(radio('Pro'))
      expect(validate).toHaveBeenLastCalledWith('pro')
      expect(form().checkValidity()).toBe(true)
    })
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <Plans defaultValue="pro" />
        <RadioGroup aria-label="回答" orientation="horizontal" required>
          <Radio value="yes">はい</Radio>
          <Radio value="no">いいえ</Radio>
        </RadioGroup>
        <RadioGroup aria-label="表示" appearance="segmented" defaultValue="list" disabled>
          <Radio value="list">一覧</Radio>
          <Radio value="card">カード</Radio>
        </RadioGroup>
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
