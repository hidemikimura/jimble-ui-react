import { act, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Card } from './Card'

type IoCallback = (entries: IntersectionObserverEntry[]) => void

/** IntersectionObserver を差し替え、呼び出しを手動で発火できるようにする */
function mockIntersectionObserver() {
  const instances: { callback: IoCallback; targets: Element[]; disconnected: boolean }[] = []
  class FakeObserver {
    record: { callback: IoCallback; targets: Element[]; disconnected: boolean }
    constructor(callback: IoCallback) {
      this.record = { callback, targets: [], disconnected: false }
      instances.push(this.record)
    }
    observe(target: Element) {
      this.record.targets.push(target)
    }
    unobserve() {}
    disconnect() {
      this.record.disconnected = true
    }
    takeRecords() {
      return []
    }
  }
  vi.stubGlobal('IntersectionObserver', FakeObserver)
  return instances
}

function setTop(el: Element, top: number) {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({ top } as DOMRect)
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Card', () => {
  it('renders the body in a div root with jimble markers', () => {
    render(<Card>本文</Card>)
    const body = screen.getByText('本文')
    expect(body).toHaveAttribute('data-part', 'body')
    const root = body.parentElement!
    expect(root).toHaveAttribute('data-jimble', 'card')
    expect(root.className).toContain('jimble')
    expect(root.className).toContain('jb:ring-inset')
    expect(root.className).toContain('jb:before:[box-shadow:var(--_shadow)]')
  })

  it('renders header and footer only when given', () => {
    const { container, rerender } = render(<Card>本文</Card>)
    expect(container.querySelector('[data-part="header"]')).toBeNull()
    expect(container.querySelector('[data-part="footer"]')).toBeNull()
    rerender(
      <Card header={<h2>見出し</h2>} footer={<div>操作</div>}>
        本文
      </Card>,
    )
    expect(container.querySelector('[data-part="header"]')).toHaveTextContent('見出し')
    expect(container.querySelector('[data-part="footer"]')).toHaveTextContent('操作')
  })

  it('uses the public padding variable on each section', () => {
    render(<Card header="h">本文</Card>)
    expect(screen.getByText('本文').className).toContain('--jimble-card-padding')
    expect(screen.getByText('h').className).toContain('--jimble-card-padding')
  })

  it('does not stick the footer without stickyFooter', () => {
    const { container } = render(<Card footer="操作">本文</Card>)
    const wrap = container.querySelector('[data-part="footer"]')!.parentElement!
    expect(wrap.className).not.toContain('jb:sticky')
    expect(container.querySelector('[data-sentinel]')).toBeNull()
    expect(container.firstElementChild).not.toHaveAttribute('data-stuck-footer')
  })

  it('marks the footer as stuck while it is displaced from its natural position', () => {
    const instances = mockIntersectionObserver()
    const { container } = render(
      <Card stickyFooter footer="操作">
        本文
      </Card>,
    )
    const root = container.firstElementChild!
    const sentinel = container.querySelector<HTMLElement>('[data-sentinel="footer"]')!
    const wrap = sentinel.nextElementSibling!
    expect(wrap.className).toContain('jb:sticky')
    expect(instances.at(-1)!.targets).toContain(sentinel)

    // 貼り付いている: 実際の位置が本来の位置より上
    setTop(sentinel, 500)
    setTop(wrap, 200)
    act(() => instances.at(-1)!.callback([]))
    expect(root).toHaveAttribute('data-stuck-footer')
    expect(wrap.className).toContain('--jimble-card-sticky-shadow')

    // 末尾までスクロール: 本来の位置に戻る
    setTop(wrap, 500)
    act(() => instances.at(-1)!.callback([]))
    expect(root).not.toHaveAttribute('data-stuck-footer')
  })

  it('marks the header as stuck when it moves below its natural position', () => {
    const instances = mockIntersectionObserver()
    const { container } = render(
      <Card stickyHeader header="見出し">
        本文
      </Card>,
    )
    const sentinel = container.querySelector<HTMLElement>('[data-sentinel="header"]')!
    setTop(sentinel, -300)
    setTop(sentinel.nextElementSibling!, 0)
    act(() => instances.at(-1)!.callback([]))
    expect(container.firstElementChild).toHaveAttribute('data-stuck-header')
  })

  it('disconnects the observer on unmount', () => {
    const instances = mockIntersectionObserver()
    const { unmount } = render(
      <Card stickyFooter footer="操作">
        本文
      </Card>,
    )
    unmount()
    expect(instances.every((i) => i.disconnected)).toBe(true)
  })

  it('applies classNames to parts and forwards ref', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <Card
        ref={ref}
        className="root"
        header="h"
        footer="f"
        classNames={{ base: 'b', header: 'hh', body: 'bb', footer: 'ff' }}
      >
        本文
      </Card>,
    )
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
    expect(ref.current).toHaveClass('root', 'b')
    expect(container.querySelector('[data-part="header"]')).toHaveClass('hh')
    expect(container.querySelector('[data-part="body"]')).toHaveClass('bb')
    expect(container.querySelector('[data-part="footer"]')).toHaveClass('ff')
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <Card header={<h2>見出し</h2>} footer={<div>操作</div>} stickyFooter>
        本文
      </Card>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
