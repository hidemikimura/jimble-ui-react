import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Field } from '../field'
import { ColorInput, type ColorInputProps } from '.'

const textbox = (container: HTMLElement) => container.querySelector<HTMLInputElement>('input[data-part="input"]')!
const swatchButton = () => screen.getByRole('button', { name: '色を選ぶ' })
const popup = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-part="popup"]')!
const isOpen = (container: HTMLElement) => popup(container).matches(':popover-open')
const slider = (container: HTMLElement, key: string) =>
  container.querySelector<HTMLInputElement>(`[data-slider="${key}"]`)
const formData = (container: HTMLElement) =>
  Object.fromEntries(new FormData(container.querySelector('form')!)) as Record<string, string>

/** ブラウザと同じく、input（値の変化）→ change（離した）の順でスライダーを動かす */
function setSlider(container: HTMLElement, key: string, value: number) {
  const el = slider(container, key)!
  fireEvent.input(el, { target: { value: String(value) } })
  fireEvent.change(el, { target: { value: String(value) } })
}

function renderInForm(props: Partial<ColorInputProps> = {}) {
  return render(
    <form>
      <ColorInput name="c" aria-label="テーマ色" {...props} />
    </form>,
  )
}

describe('ColorInput: value and normalization', () => {
  it('normalizes defaultValue to lowercase #rrggbb and submits it', () => {
    const { container } = renderInForm({ defaultValue: '#4F46E5' })
    expect(textbox(container).value).toBe('#4f46e5')
    expect(formData(container)).toEqual({ c: '#4f46e5' })
  })

  it('does not submit when empty', () => {
    const { container } = renderInForm()
    expect(formData(container)).toEqual({})
  })

  it('accepts 3-digit, no-hash, uppercase and full-width input', () => {
    const { container } = renderInForm()
    for (const [typed, hex] of [
      ['#46e', '#4466ee'],
      ['4f46e5', '#4f46e5'],
      ['#4F46E5', '#4f46e5'],
      ['＃４ｆ４６ｅ５', '#4f46e5'],
    ] as const) {
      fireEvent.change(textbox(container), { target: { value: typed } })
      expect(formData(container)).toEqual({ c: hex })
    }
  })

  it('formats the text on blur', async () => {
    const user = userEvent.setup()
    const { container } = renderInForm()
    await user.type(textbox(container), '46e')
    await user.tab()
    expect(textbox(container).value).toBe('#4466ee')
  })

  it('reflects the current color on the swatch', () => {
    renderInForm({ defaultValue: '#ff0000' })
    expect(swatchButton().style.getPropertyValue('--_swatch')).toBe('#ff0000')
  })

  it('resets to defaultValue on form reset', async () => {
    const { container } = renderInForm({ defaultValue: '#111111' })
    fireEvent.change(textbox(container), { target: { value: '#222222' } })
    await act(async () => {
      container.querySelector('form')!.reset()
      await new Promise((r) => setTimeout(r, 10))
    })
    expect(textbox(container).value).toBe('#111111')
    expect(formData(container)).toEqual({ c: '#111111' })
  })

  it('calls onValueChange on every input and onValueCommit once on Enter, then submits', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const onValueCommit = vi.fn()
    const onSubmit = vi.fn((e: { preventDefault(): void }) => e.preventDefault())
    const { container } = render(
      <form onSubmit={onSubmit}>
        <ColorInput name="c" aria-label="色" onValueChange={onValueChange} onValueCommit={onValueCommit} />
      </form>,
    )
    await user.type(textbox(container), '#abcdef')
    expect(onValueChange).toHaveBeenLastCalledWith('#abcdef')
    expect(onValueCommit).not.toHaveBeenCalled()
    await user.keyboard('{Enter}')
    expect(onValueCommit).toHaveBeenCalledTimes(1)
    expect(onValueCommit).toHaveBeenCalledWith('#abcdef')
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('supports controlled value', async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [value, setValue] = useState('#ff0000')
      return (
        <>
          <ColorInput aria-label="色" value={value} onValueChange={setValue} />
          <output>{value}</output>
          <button type="button" onClick={() => setValue('#00ff00')}>
            set
          </button>
        </>
      )
    }
    const { container } = render(<Controlled />)
    await user.clear(textbox(container))
    await user.type(textbox(container), '#123456')
    expect(screen.getByRole('status')).toHaveTextContent('#123456')
    await user.click(screen.getByRole('button', { name: 'set' }))
    expect(textbox(container).value).toBe('#00ff00')
  })

  it('keeps the text when the controlled value is fixed by the parent', () => {
    const { container } = render(<ColorInput aria-label="色" value="#ff0000" />)
    fireEvent.change(textbox(container), { target: { value: '#00ff00' } })
    expect(textbox(container).value).toBe('#ff0000')
  })
})

describe('ColorInput: validation', () => {
  it('shows the format message in a Field after blur, and valueMissing when required', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Field label="テーマ色" required>
        <ColorInput name="c" />
      </Field>,
    )
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: /テーマ色/ })
    await user.click(input)
    await user.tab()
    expect(container).toHaveTextContent('この項目は必須です')
    await user.type(input, 'zzz')
    expect(container).toHaveTextContent('色を #RRGGBB の形式で入力してください')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input.validity.valid).toBe(false)
    await user.clear(input)
    await user.type(input, '#abcdef')
    expect(input.validity.valid).toBe(true)
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('blocks form submission while the format is invalid', () => {
    const onSubmit = vi.fn((e: { preventDefault(): void }) => e.preventDefault())
    const { container } = render(
      <form onSubmit={onSubmit}>
        <ColorInput name="c" aria-label="色" />
      </form>,
    )
    fireEvent.change(textbox(container), { target: { value: 'zzz' } })
    expect(container.querySelector('form')!.checkValidity()).toBe(false)
  })

  it('combines with the Field validate after its own format check', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Field label="色" validate={(v) => (v === '#000000' ? '黒は使えません' : null)}>
        <ColorInput />
      </Field>,
    )
    const input = textbox(container)
    await user.type(input, '#000000')
    await user.tab()
    expect(container).toHaveTextContent('黒は使えません')
    await user.clear(input)
    await user.type(input, '#00')
    expect(container).toHaveTextContent('色を #RRGGBB の形式で入力してください')
  })
})

describe('ColorInput: popup', () => {
  it('opens from the swatch, focuses the hue slider and returns to the input on Escape', async () => {
    const user = userEvent.setup()
    const { container } = renderInForm({ defaultValue: '#4f46e5' })
    await user.click(swatchButton())
    expect(isOpen(container)).toBe(true)
    expect(swatchButton()).toHaveAttribute('aria-expanded', 'true')
    expect(document.activeElement).toBe(slider(container, 'h'))
    await user.keyboard('{Escape}')
    expect(isOpen(container)).toBe(false)
    expect(document.activeElement).toBe(textbox(container))
  })

  it('opens with ArrowDown from the input', async () => {
    const user = userEvent.setup()
    const { container } = renderInForm()
    await user.click(textbox(container))
    await user.keyboard('{ArrowDown}')
    expect(isOpen(container)).toBe(true)
  })

  it('updates the value from sliders and commits on release', async () => {
    const user = userEvent.setup()
    const onValueCommit = vi.fn()
    const { container } = renderInForm({ defaultValue: '#ff0000', onValueCommit })
    await user.click(swatchButton())
    expect(slider(container, 'h')!.value).toBe('0')
    setSlider(container, 'h', 120)
    expect(formData(container)).toEqual({ c: '#00ff00' })
    expect(textbox(container).value).toBe('#00ff00')
    expect(onValueCommit).toHaveBeenCalledTimes(1)
    expect(onValueCommit).toHaveBeenCalledWith('#00ff00')
  })

  it('keeps the hue when saturation goes to 0', async () => {
    const user = userEvent.setup()
    const { container } = renderInForm({ defaultValue: '#ff0000' })
    await user.click(swatchButton())
    setSlider(container, 'h', 200)
    setSlider(container, 's', 0)
    setSlider(container, 's', 100)
    expect(slider(container, 'h')!.value).toBe('200')
  })

  it('picks a preset and clears with the clear button', async () => {
    const user = userEvent.setup()
    const { container } = renderInForm({ presets: '#111111, #222222' })
    await user.click(swatchButton())
    const presets = [...container.querySelectorAll<HTMLButtonElement>('[data-part="preset"]')]
    expect(presets).toHaveLength(2)
    await user.click(presets[1]!)
    expect(formData(container)).toEqual({ c: '#222222' })
    expect(presets[1]).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByRole('button', { name: 'クリア' }))
    expect(formData(container)).toEqual({})
    expect(isOpen(container)).toBe(false)
  })

  it('accepts presets as an array', async () => {
    const { container } = renderInForm({ presets: ['#ABC', 'nope', '#123456'] })
    const colors = [...container.querySelectorAll<HTMLElement>('[data-part="preset"]')].map((b) => b.dataset.color)
    expect(colors).toEqual(['#aabbcc', '#123456'])
  })

  it('cannot be opened when disabled or readOnly', () => {
    const { unmount } = render(<ColorInput aria-label="色" disabled />)
    expect(swatchButton()).toBeDisabled()
    unmount()
    render(<ColorInput aria-label="色" readOnly />)
    expect(swatchButton()).toBeDisabled()
  })

  it('supports controlled open', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const { container, rerender } = render(<ColorInput aria-label="色" open={false} onOpenChange={onOpenChange} />)
    await user.click(swatchButton())
    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(isOpen(container)).toBe(false)
    rerender(<ColorInput aria-label="色" open onOpenChange={onOpenChange} />)
    expect(isOpen(container)).toBe(true)
  })
})

describe('ColorInput: alpha', () => {
  it('has no alpha slider and rejects 8 digits without alpha', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Field label="色">
        <ColorInput />
      </Field>,
    )
    await user.click(swatchButton())
    expect(slider(container, 'a')).toBeNull()
    fireEvent.change(textbox(container), { target: { value: '#ff000080' } })
    expect(textbox(container).validity.valid).toBe(false)
  })

  it('normalizes #rrggbbaa and shows the opacity percentage', async () => {
    const user = userEvent.setup()
    const { container } = renderInForm({ alpha: true, defaultValue: '#FF000080' })
    expect(textbox(container).value).toBe('#ff000080')
    expect(formData(container)).toEqual({ c: '#ff000080' })
    await user.click(swatchButton())
    expect(slider(container, 'a')!.value).toBe('50')
    expect(slider(container, 'a')).toHaveAttribute('aria-valuetext', '50%')
    expect(swatchButton().style.getPropertyValue('--_swatch')).toBe('#ff000080')
  })

  it('accepts #rgba / #rrggbbaa and shortens opaque colors', () => {
    const { container } = renderInForm({ alpha: true })
    fireEvent.change(textbox(container), { target: { value: '#f008' } })
    expect(formData(container)).toEqual({ c: '#ff000088' })
    fireEvent.change(textbox(container), { target: { value: '#ff0000ff' } })
    expect(formData(container)).toEqual({ c: '#ff0000' })
    fireEvent.change(textbox(container), { target: { value: '#ff00008' } })
    expect(textbox(container).validationMessage).toContain('#RRGGBBAA')
  })

  it('changes opacity with the slider and keeps it when the hue moves', async () => {
    const user = userEvent.setup()
    const onValueCommit = vi.fn()
    const { container } = renderInForm({ alpha: true, defaultValue: '#ff0000', onValueCommit })
    await user.click(swatchButton())
    expect(slider(container, 'a')!.value).toBe('100')
    setSlider(container, 'a', 50)
    expect(formData(container)).toEqual({ c: '#ff000080' })
    expect(onValueCommit).toHaveBeenCalledTimes(1)
    setSlider(container, 'h', 120)
    expect(formData(container)).toEqual({ c: '#00ff0080' })
    setSlider(container, 'a', 0)
    expect(formData(container)).toEqual({ c: '#00ff0000' })
  })

  it('uses the typed opacity after opacity 0', () => {
    const onValueChange = vi.fn()
    const { container } = renderInForm({ alpha: true, defaultValue: '#ff000000', onValueChange })
    fireEvent.change(textbox(container), { target: { value: '#00ff00' } })
    expect(onValueChange).toHaveBeenLastCalledWith('#00ff00')
  })

  it('allows #rrggbbaa presets only with alpha', async () => {
    const user = userEvent.setup()
    const { container, unmount } = renderInForm({ alpha: true, presets: '#ff000080 #00ff00' })
    await user.click(swatchButton())
    const presets = [...container.querySelectorAll<HTMLButtonElement>('[data-part="preset"]')]
    expect(presets.map((b) => b.dataset.color)).toEqual(['#ff000080', '#00ff00'])
    await user.click(presets[0]!)
    expect(formData(container)).toEqual({ c: '#ff000080' })
    expect(slider(container, 'a')!.value).toBe('50')
    unmount()
    const other = renderInForm({ presets: '#ff000080 #00ff00' })
    expect(other.container.querySelectorAll('[data-part="preset"]')).toHaveLength(1)
  })

  it('drops the alpha from the value when alpha is turned off', () => {
    const { container, rerender } = renderInForm({ alpha: true, defaultValue: '#ff000080' })
    rerender(
      <form>
        <ColorInput name="c" aria-label="テーマ色" defaultValue="#ff000080" />
      </form>,
    )
    expect(textbox(container).value).toBe('#ff0000')
    expect(formData(container)).toEqual({ c: '#ff0000' })
  })
})

describe('ColorInput: props and accessibility', () => {
  it('forwards ref to the text input and applies className / classNames', () => {
    const ref = createRef<HTMLInputElement>()
    const { container } = render(
      <ColorInput aria-label="色" ref={ref} className="extra" classNames={{ base: 'b', input: 'i', popup: 'p' }} />,
    )
    expect(ref.current).toBe(textbox(container))
    const root = container.querySelector('[data-jimble="color-input"]')!
    expect(root).toHaveClass('jimble', 'extra')
    expect(container.querySelector('[data-part="base"]')).toHaveClass('b')
    expect(textbox(container)).toHaveClass('i')
    expect(popup(container)).toHaveClass('p')
  })

  it('has no axe violations in a Field, closed and open', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Field label="テーマ色" hint="例: #4f46e5">
        <ColorInput name="c" defaultValue="#4f46e5" />
      </Field>,
    )
    expect(screen.getByRole('textbox', { name: 'テーマ色' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await user.click(swatchButton())
    expect(await axe(container)).toHaveNoViolations()
  })

  it('has no axe violations with alpha open, and the opacity slider is named', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Field label="背景色">
        <ColorInput name="c" alpha defaultValue="#4f46e580" />
      </Field>,
    )
    await user.click(swatchButton())
    expect(screen.getByRole('slider', { name: '不透明度' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
