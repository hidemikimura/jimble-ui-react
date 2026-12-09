import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { setLocale } from '../../i18n'
import en from '../../locales/en'
import { Banner, type BannerVariant } from './Banner'

afterEach(() => {
  act(() => setLocale({ $locale: 'ja' }))
})

describe('Banner', () => {
  it('uses role=alert for danger / warning and role=status for info, with a variant label', () => {
    const cases = [
      ['danger', 'alert', 'エラー'],
      ['warning', 'alert', '警告'],
      ['info', 'status', '情報'],
    ] as const
    for (const [variant, role, label] of cases) {
      const { container, unmount } = render(<Banner variant={variant}>今夜 22 時から保守します</Banner>)
      const base = container.firstElementChild!
      expect(base).toHaveAttribute('role', role)
      expect(base).toHaveAttribute('data-jimble', 'banner')
      expect(base.className).toContain('jimble')
      expect(base.querySelector('.jb\\:sr-only')!.textContent).toBe(`${label}: `)
      unmount()
    }
  })

  it('falls back to info for unknown variants', () => {
    const { container } = render(<Banner variant={'success' as BannerVariant}>お知らせ</Banner>)
    expect(container.firstElementChild).toHaveAttribute('data-variant', 'info')
    expect(container.firstElementChild).toHaveAttribute('role', 'status')
  })

  it('follows locale changes for the variant label', () => {
    render(<Banner variant="danger">障害</Banner>)
    act(() => setLocale(en))
    expect(screen.getByRole('alert')).toHaveTextContent(/^Error: 障害/)
  })

  it('reads colors from the public CSS variables', () => {
    const { container } = render(<Banner>お知らせ</Banner>)
    expect(container.firstElementChild!.className).toContain('jb:bg-(--jimble-banner-bg,var(--_bg))')
    expect(container.firstElementChild!.className).toContain('jb:[color:var(--jimble-banner-text,var(--_fg))]')
  })

  it('renders a close button only when dismissible and hides on click (uncontrolled)', async () => {
    const onDismiss = vi.fn()
    const { rerender } = render(<Banner>お知らせ</Banner>)
    expect(screen.queryByRole('button')).toBeNull()
    rerender(
      <Banner dismissible onDismiss={onDismiss}>
        お知らせ
      </Banner>,
    )
    await userEvent.click(screen.getByRole('button', { name: '閉じる' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('stays open in controlled mode until the parent closes it', async () => {
    const onDismiss = vi.fn()
    const { rerender } = render(
      <Banner dismissible open onDismiss={onDismiss}>
        お知らせ
      </Banner>,
    )
    await userEvent.click(screen.getByRole('button', { name: '閉じる' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status')).toBeInTheDocument()
    rerender(
      <Banner dismissible open={false}>
        お知らせ
      </Banner>,
    )
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('works with state in the parent', async () => {
    function Host() {
      const [open, setOpen] = useState(true)
      return (
        <Banner dismissible open={open} onDismiss={() => setOpen(false)}>
          お知らせ
        </Banner>
      )
    }
    render(<Host />)
    await userEvent.click(screen.getByRole('button'))
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('does not render when defaultOpen is false', () => {
    const { container } = render(<Banner defaultOpen={false}>お知らせ</Banner>)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders actions, a custom icon, and applies classNames and ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Banner
        ref={ref}
        icon={<span>I</span>}
        actions={<button type="button">再読み込み</button>}
        dismissible
        classNames={{ content: 'my-content', 'close-button': 'my-close', icon: 'my-icon' }}
      >
        一部の機能が使えません。
      </Banner>,
    )
    expect(ref.current).toBe(container.firstElementChild)
    expect(container.querySelector('[data-part="icon"]')).toHaveTextContent('I')
    expect(container.querySelector('[data-part="icon"]')).toHaveClass('my-icon')
    expect(container.querySelector('[data-part="actions"]')).toContainElement(
      screen.getByRole('button', { name: '再読み込み' }),
    )
    expect(container.querySelector('[data-part="content"]')).toHaveClass('my-content')
    expect(screen.getByRole('button', { name: '閉じる' })).toHaveClass('my-close')
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <Banner variant="info">今夜 22 時から 23 時まで、保守のため止まります。</Banner>
        <Banner variant="warning" dismissible>
          契約の期限が近づいています。<a href="#plan">プランを見る</a>
        </Banner>
        <Banner variant="danger" actions={<button type="button">再読み込み</button>}>
          一部の機能が使えません。
        </Banner>
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
