import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { DescriptionItem, DescriptionList, type DescriptionListProps } from './DescriptionList'

function Profile(props: DescriptionListProps) {
  return (
    <DescriptionList {...props}>
      <DescriptionItem label="氏名">山田 太郎</DescriptionItem>
      <DescriptionItem label={<span>メール</span>}>
        <a href="mailto:taro@example.com">taro@example.com</a>
      </DescriptionItem>
      <DescriptionItem label="登録日">2026-09-29</DescriptionItem>
    </DescriptionList>
  )
}

describe('DescriptionList', () => {
  it('renders native dl / dt / dd with term and definition roles', () => {
    const { container } = render(<Profile />)
    const dl = container.querySelector('dl')!
    expect(dl).toHaveAttribute('data-jimble', 'description-list')
    expect(dl.className).toContain('jimble')
    const terms = screen.getAllByRole('term')
    const defs = screen.getAllByRole('definition')
    expect(terms.map((t) => t.textContent)).toEqual(['氏名', 'メール', '登録日'])
    expect(defs[0]).toHaveTextContent('山田 太郎')
    expect(terms[0]!.tagName).toBe('DT')
    expect(defs[0]!.tagName).toBe('DD')
  })

  it('groups each pair in a display: contents wrapper so the pair joins the parent grid', () => {
    const { container } = render(<Profile />)
    const item = container.querySelector('[data-jimble="description-item"]')!
    expect(item.tagName).toBe('DIV')
    expect(item.className).toContain('jb:contents')
    expect(item.querySelector('dt')).not.toBeNull()
  })

  it('uses two columns on wide screens for horizontal and one column for vertical', () => {
    const { container, rerender } = render(<Profile />)
    const dl = container.querySelector('dl')!
    expect(dl).toHaveAttribute('data-layout', 'horizontal')
    expect(dl.className).toContain('jb:sm:grid-cols-')
    rerender(<Profile layout="vertical" />)
    expect(dl).toHaveAttribute('data-layout', 'vertical')
    expect(dl.className).not.toContain('jb:sm:grid-cols-')
    expect(screen.getAllByRole('term')[0]!.className).not.toContain('jb:shadow-[inset')
  })

  it('draws a divider (inset shadow) under label and value', () => {
    render(<Profile />)
    expect(screen.getAllByRole('definition')[0]!.className).toContain('jb:shadow-[inset_0_-1px_0_')
  })

  it('applies classNames to parts and forwards refs', () => {
    const listRef = createRef<HTMLDListElement>()
    const itemRef = createRef<HTMLDivElement>()
    render(
      <DescriptionList ref={listRef} className="list">
        <DescriptionItem ref={itemRef} label="氏名" classNames={{ label: 'l-cls', value: 'v-cls' }}>
          山田
        </DescriptionItem>
      </DescriptionList>,
    )
    expect(listRef.current?.tagName).toBe('DL')
    expect(listRef.current).toHaveClass('list')
    expect(itemRef.current?.tagName).toBe('DIV')
    expect(screen.getByRole('term')).toHaveClass('l-cls')
    expect(screen.getByRole('definition')).toHaveClass('v-cls')
  })

  it('has no axe violations', async () => {
    const { container } = render(<Profile />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
