import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { setLocale } from '../../i18n'
import en from '../../locales/en'
import { Alert, type AlertVariant } from './Alert'

const VARIANTS: AlertVariant[] = ['info', 'success', 'warning', 'danger']

afterEach(() => {
  act(() => setLocale({ $locale: 'ja' }))
})

describe('Alert', () => {
  it('uses role=alert for danger / warning and role=status otherwise', () => {
    const { container } = render(
      <>
        {VARIANTS.map((v) => (
          <Alert key={v} variant={v}>
            本文
          </Alert>
        ))}
      </>,
    )
    const roles = [...container.querySelectorAll('[data-jimble="alert"]')].map((el) =>
      el.getAttribute('role'),
    )
    expect(roles).toEqual(['status', 'status', 'alert', 'alert'])
  })

  it('falls back to info for an unknown variant', () => {
    render(<Alert variant={'x' as AlertVariant}>本文</Alert>)
    const root = screen.getByRole('status')
    expect(root).toHaveAttribute('data-variant', 'info')
    expect(root.className).toContain('jb:bg-surface-info')
  })

  it('adds a visually hidden variant name that follows the locale', () => {
    render(<Alert variant="danger">保存できません</Alert>)
    const root = screen.getByRole('alert')
    expect(root).toHaveTextContent('エラー')
    act(() => setLocale(en))
    expect(root).toHaveTextContent('Error')
  })

  it('renders a default icon and lets icon replace it', () => {
    const { container, rerender } = render(<Alert>本文</Alert>)
    expect(container.querySelector('[data-part="icon"] svg')).not.toBeNull()
    rerender(<Alert icon={<span>★</span>}>本文</Alert>)
    const icon = container.querySelector('[data-part="icon"]')!
    expect(icon.querySelector('svg')).toBeNull()
    expect(icon).toHaveTextContent('★')
  })

  it('renders title and actions only when given', () => {
    const { container, rerender } = render(<Alert>本文</Alert>)
    expect(container.querySelector('[data-part="title"]')).toBeNull()
    expect(container.querySelector('[data-part="actions"]')).toBeNull()
    rerender(
      <Alert title="見出し" actions={<button type="button">詳細</button>}>
        本文
      </Alert>,
    )
    expect(container.querySelector('[data-part="title"]')).toHaveTextContent('見出し')
    expect(container.querySelector('[data-part="body"]')).toHaveClass('jb:mt-1')
    expect(screen.getByRole('button', { name: '詳細' })).toBeInTheDocument()
  })

  it('has no close button unless dismissible', () => {
    render(<Alert>本文</Alert>)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('dismissible: calls onDismiss and hides itself (uncontrolled)', async () => {
    const onDismiss = vi.fn()
    render(
      <Alert dismissible onDismiss={onDismiss}>
        本文
      </Alert>,
    )
    const close = screen.getByRole('button', { name: '閉じる' })
    await userEvent.click(close)
    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('can be dismissed with the keyboard', async () => {
    render(<Alert dismissible>本文</Alert>)
    await userEvent.tab()
    expect(screen.getByRole('button', { name: '閉じる' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('stays visible in controlled mode until the parent closes it', async () => {
    const onDismiss = vi.fn()
    const { rerender } = render(
      <Alert dismissible open onDismiss={onDismiss}>
        本文
      </Alert>,
    )
    await userEvent.click(screen.getByRole('button', { name: '閉じる' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status')).toBeInTheDocument()
    rerender(
      <Alert dismissible open={false} onDismiss={onDismiss}>
        本文
      </Alert>,
    )
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('works with state held by the parent', async () => {
    function Host() {
      const [open, setOpen] = useState(true)
      return (
        <Alert dismissible open={open} onDismiss={() => setOpen(false)}>
          本文
        </Alert>
      )
    }
    render(<Host />)
    await userEvent.click(screen.getByRole('button', { name: '閉じる' }))
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('renders nothing when defaultOpen is false', () => {
    render(<Alert defaultOpen={false}>本文</Alert>)
    expect(screen.queryByText('本文')).toBeNull()
  })

  it('applies classNames to parts and forwards ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Alert
        ref={ref}
        dismissible
        title="t"
        actions="a"
        className="root"
        classNames={{
          base: 'b',
          icon: 'i',
          content: 'c',
          title: 'tt',
          body: 'bd',
          actions: 'ac',
          'close-button': 'cb',
        }}
      >
        本文
      </Alert>,
    )
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
    expect(ref.current).toHaveClass('root', 'b')
    const expected: [string, string][] = [
      ['icon', 'i'],
      ['content', 'c'],
      ['title', 'tt'],
      ['body', 'bd'],
      ['actions', 'ac'],
      ['close-button', 'cb'],
    ]
    for (const [part, cls] of expected) {
      expect(container.querySelector(`[data-part="${part}"]`)).toHaveClass(cls)
    }
  })

  it('has no axe violations with title, actions and close button', async () => {
    const { container } = render(
      <div>
        {VARIANTS.map((v) => (
          <Alert key={v} variant={v} dismissible title="見出し" actions={<button type="button">詳細</button>}>
            本文
          </Alert>
        ))}
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
