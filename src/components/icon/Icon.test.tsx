import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { check } from '../../icons'
import { Icon } from './Icon'

describe('Icon', () => {
  it('is decorative without a label', () => {
    const { container } = render(<Icon icon={check} />)
    const root = container.firstElementChild!
    expect(root).toHaveAttribute('aria-hidden', 'true')
    expect(root).not.toHaveAttribute('role')
    expect(root.querySelector('svg')).toHaveAttribute('viewBox', '0 0 20 20')
  })

  it('has role="img" and a name with a label', () => {
    render(<Icon icon={check} label="完了" />)
    expect(screen.getByRole('img', { name: '完了' })).toBeInTheDocument()
  })

  it('renders the icon body', () => {
    const { container } = render(<Icon icon={check} />)
    expect(container.querySelector('svg path')).not.toBeNull()
  })

  it('has no axe violations', async () => {
    const { container } = render(<Icon icon={check} label="完了" size="lg" />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
