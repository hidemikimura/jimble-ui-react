import { act, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { setLocale } from '../../i18n'
import ja from '../../i18n/messages'
import en from '../../locales/en'
import { Spinner } from './Spinner'

describe('Spinner', () => {
  it('announces the default loading label with role="status"', () => {
    render(<Spinner />)
    expect(screen.getByRole('status')).toHaveTextContent('読み込み中')
  })

  it('uses a custom label', () => {
    render(<Spinner label="保存中" />)
    expect(screen.getByRole('status')).toHaveTextContent('保存中')
  })

  it('is removed from the accessibility tree when decorative', () => {
    render(<Spinner decorative />)
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('follows locale changes', () => {
    render(<Spinner />)
    act(() => setLocale(en))
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
    act(() => setLocale(ja))
    expect(screen.getByRole('status')).toHaveTextContent('読み込み中')
  })

  it('applies classNames to parts', () => {
    const { container } = render(<Spinner classNames={{ icon: 'my-icon' }} />)
    expect(container.querySelector('[data-part="icon"]')).toHaveClass('my-icon')
  })

  it('has no axe violations', async () => {
    const { container } = render(<Spinner size="lg" variant="primary" />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
