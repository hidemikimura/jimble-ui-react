import { act, fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { setLocale } from '../../i18n'
import en from '../../locales/en'
import { Avatar } from './Avatar'
import { AvatarGroup, avatarLimit } from './AvatarGroup'
import { initials } from './initials'

afterEach(() => {
  act(() => setLocale({ $locale: 'ja' }))
})

const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
const BROKEN = 'data:image/png;base64,AAAA'
const part = (root: Element, name: string) => root.querySelector<HTMLElement>(`[data-part="${name}"]`)

describe('initials', () => {
  it.each([
    ['Hanako Sato', 'HS'],
    ['hanako', 'H'],
    ['Mary Jane Watson', 'MW'],
    ['佐藤 花子', '佐'],
    ['佐藤　花子', '佐'],
    ['ジョン・スミス', 'ジ'],
    ['  ', ''],
    ['👩‍💻 dev', '👩‍💻'],
  ])('%s -> %s', (name, expected) => {
    expect(initials(name)).toBe(expected)
  })
})

describe('Avatar', () => {
  it('uses the name as the role="img" label and shows initials', () => {
    render(<Avatar name="佐藤 花子" />)
    const root = screen.getByRole('img', { name: '佐藤 花子' })
    expect(root).toHaveAttribute('data-jimble', 'avatar')
    expect(root).toHaveClass('jimble')
    expect(part(root, 'initials')).toHaveTextContent('佐')
    expect(part(root, 'initials')).toHaveAttribute('aria-hidden', 'true')
  })

  it('is hidden from assistive tech when decorative or unnamed (unnamed shows a person icon)', () => {
    const { container } = render(
      <>
        <Avatar name="Hanako Sato" decorative />
        <Avatar />
      </>,
    )
    const [deco, anon] = [...container.querySelectorAll('[data-jimble="avatar"]')]
    expect(deco).toHaveAttribute('aria-hidden', 'true')
    expect(deco).not.toHaveAttribute('role')
    expect(part(deco!, 'initials')).toHaveTextContent('HS')
    expect(anon).toHaveAttribute('aria-hidden', 'true')
    expect(anon!.querySelector('svg')).not.toBeNull()
  })

  it('shows the image, falls back to initials on error, and retries when src changes', () => {
    const { container, rerender } = render(<Avatar name="Hanako Sato" src={PIXEL} />)
    const root = container.firstElementChild!
    const img = part(root, 'image')!
    expect(img).toHaveAttribute('alt', '')
    expect(part(root, 'initials')).toBeNull()

    rerender(<Avatar name="Hanako Sato" src={BROKEN} />)
    fireEvent.error(part(root, 'image')!)
    expect(part(root, 'image')).toBeNull()
    expect(part(root, 'initials')).toHaveTextContent('HS')

    rerender(<Avatar name="Hanako Sato" src={PIXEL} />)
    expect(part(root, 'image')).not.toBeNull()
  })

  it('maps size and shape to classes, with public CSS variables', () => {
    const { container } = render(
      <>
        <Avatar name="A" size="sm" />
        <Avatar name="A" />
        <Avatar name="A" size="lg" shape="square" />
      </>,
    )
    const [sm, md, lg] = [...container.querySelectorAll('[data-jimble="avatar"]')].map((e) => e.className)
    expect(sm).toContain('calc(var(--_t-spacing)_*_6)')
    expect(md).toContain('calc(var(--_t-spacing)_*_8)')
    expect(md).toContain('jb:rounded-full')
    expect(lg).toContain('calc(var(--_t-spacing)_*_10)')
    expect(lg).toContain('--jimble-avatar-radius')
    expect(lg).not.toContain('jb:rounded-full')
    for (const v of ['--jimble-avatar-size', '--jimble-avatar-bg', '--jimble-avatar-text', '--jimble-avatar-ring']) {
      expect(md).toContain(v)
    }
  })

  it('applies classNames to parts and className to the root, and forwards ref', () => {
    const ref = createRef<HTMLSpanElement>()
    render(<Avatar ref={ref} name="A" className="root" classNames={{ base: 'b', initials: 'i' }} />)
    expect(ref.current).toHaveClass('root', 'b')
    expect(part(ref.current!, 'initials')).toHaveClass('i')
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <Avatar name="佐藤 花子" />
        <Avatar name="Hanako Sato" src={PIXEL} />
        <Avatar name="開発部" shape="square" />
        <span>
          <Avatar name="鈴木 一郎" decorative size="sm" /> 鈴木 一郎
        </span>
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('AvatarGroup', () => {
  const NAMES = ['佐藤 花子', '鈴木 一郎', '高橋 次郎', '田中 三郎']
  const group = (max?: number, names = NAMES) => (
    <AvatarGroup label="担当者" max={max}>
      {names.map((n) => (
        <Avatar key={n} name={n} />
      ))}
    </AvatarGroup>
  )

  it('normalizes max to a positive integer', () => {
    expect(avatarLimit(undefined)).toBe(5)
    expect(avatarLimit(0)).toBe(5)
    expect(avatarLimit(Number.NaN)).toBe(5)
    expect(avatarLimit(2.7)).toBe(2)
  })

  it('shows everyone without "+N" up to max, and names the group with label', () => {
    const { container } = render(group())
    const root = screen.getByRole('group', { name: '担当者' })
    expect(root).toHaveAttribute('data-jimble', 'avatar-group')
    expect(container.querySelectorAll('[data-jimble="avatar"]')).toHaveLength(4)
    expect(part(root, 'more')).toBeNull()
  })

  it('hides avatars beyond max and announces the hidden names on "+N"', () => {
    const { container } = render(group(2))
    expect([...container.querySelectorAll('[data-jimble="avatar"]')].map((a) => a.getAttribute('aria-label'))).toEqual([
      '佐藤 花子',
      '鈴木 一郎',
    ])
    const more = screen.getByRole('img', { name: 'ほか 2 人（高橋 次郎、田中 三郎）' })
    expect(more).toHaveTextContent('+2')
    expect(more).toHaveAttribute('title', 'ほか 2 人（高橋 次郎、田中 三郎）')
  })

  it('recounts when children change and uses the short label without names', () => {
    const { rerender } = render(group(3))
    expect(screen.getByText('+1')).toBeInTheDocument()
    rerender(group(3, NAMES.slice(0, 3)))
    expect(screen.queryByText('+1')).toBeNull()
    rerender(
      <AvatarGroup max={1}>
        <Avatar name="A" />
        <Avatar />
      </AvatarGroup>,
    )
    expect(screen.getByRole('img', { name: 'ほか 1 人' })).toBeInTheDocument()
  })

  it('sizes "+N" like the first avatar and overlaps with a surface ring', () => {
    const { container } = render(
      <AvatarGroup max={1}>
        <Avatar name="A" size="lg" />
        <Avatar name="B" size="lg" />
      </AvatarGroup>,
    )
    const root = container.firstElementChild!
    expect(root.className).toContain('jb:[&>:not(:first-child)]:-ms-2')
    expect(root.className).toContain('--_avatar-ring:var(--_t-color-surface)')
    expect(part(root, 'more')!.className).toContain('calc(var(--_t-spacing)_*_10)')
  })

  it('follows the locale for the "+N" label', () => {
    render(group(3))
    act(() => setLocale(en))
    expect(screen.getByRole('img', { name: '1 more: 田中 三郎' })).toBeInTheDocument()
  })

  it('applies classNames and forwards ref', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <AvatarGroup ref={ref} max={1} className="root" classNames={{ base: 'b', more: 'm' }}>
        <Avatar name="A" />
        <Avatar name="B" />
      </AvatarGroup>,
    )
    expect(ref.current).toHaveClass('jimble', 'root', 'b')
    expect(part(ref.current!, 'more')).toHaveClass('m')
  })

  it('has no axe violations', async () => {
    const { container } = render(group(2))
    expect(await axe(container)).toHaveNoViolations()
  })
})
