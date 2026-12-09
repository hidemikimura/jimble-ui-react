import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Button } from './Button'

describe('Button', () => {
  it('renders a native button with type="button" by default', () => {
    render(<Button>保存</Button>)
    const button = screen.getByRole('button', { name: '保存' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveAttribute('data-jimble', 'button')
    expect(button.className).toContain('jimble')
  })

  it('calls onClick when pressed', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>保存</Button>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('does not call onClick while loading and announces loading text', async () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        保存
      </Button>,
    )
    const button = screen.getByRole('button')
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).toHaveAttribute('data-loading')
    expect(button).toHaveTextContent('読み込み中')
  })

  it('is disabled natively when disabled', () => {
    render(<Button disabled>保存</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('renders a link when href is given, with noopener for _blank', () => {
    render(
      <Button href="/orders" target="_blank">
        注文
      </Button>,
    )
    const link = screen.getByRole('link', { name: '注文' })
    expect(link).toHaveAttribute('href', '/orders')
    expect(link).toHaveAttribute('rel', 'noopener')
  })

  it('removes href and marks a disabled link as aria-disabled', () => {
    render(
      <Button href="/orders" disabled>
        注文
      </Button>,
    )
    const link = screen.getByRole('link')
    expect(link).not.toHaveAttribute('href')
    expect(link).toHaveAttribute('aria-disabled', 'true')
  })

  it('submits the enclosing form when type="submit"', async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit">送信</Button>
      </form>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('renders prefix and suffix and applies classNames to parts', () => {
    render(
      <Button prefix={<span>P</span>} suffix={<span>S</span>} classNames={{ label: 'my-label' }}>
        ラベル
      </Button>,
    )
    const button = screen.getByRole('button')
    expect(button.querySelector('[data-part="prefix"]')).toHaveTextContent('P')
    expect(button.querySelector('[data-part="suffix"]')).toHaveTextContent('S')
    expect(button.querySelector('[data-part="label"]')).toHaveClass('my-label')
  })

  it('warns when iconOnly has no aria-label', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<Button iconOnly>x</Button>)
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('aria-label'))
    spy.mockRestore()
  })

  it('forwards ref to the native element', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<Button ref={ref}>保存</Button>)
    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <Button variant="primary">保存</Button>
        <Button iconOnly aria-label="閉じる">
          ×
        </Button>
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('Button: data-variant', () => {
  it('exposes the variant on the root for theme CSS (default secondary)', () => {
    render(
      <>
        <Button>既定</Button>
        <Button variant="primary">主</Button>
      </>,
    )
    expect(screen.getByRole('button', { name: '既定' })).toHaveAttribute('data-variant', 'secondary')
    expect(screen.getByRole('button', { name: '主' })).toHaveAttribute('data-variant', 'primary')
  })
})
