import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Tab, TabList, TabPanel, Tabs, type TabsProps } from './Tabs'

function Orders(props: Partial<TabsProps>) {
  return (
    <Tabs label="注文の表示" {...props}>
      <TabList>
        <Tab value="all">すべて</Tab>
        <Tab value="open">未処理</Tab>
        <Tab value="closed" disabled>
          完了
        </Tab>
        <Tab value="cancel">キャンセル</Tab>
      </TabList>
      <TabPanel value="all">すべての注文</TabPanel>
      <TabPanel value="open">未処理の注文</TabPanel>
      <TabPanel value="closed">完了の注文</TabPanel>
      <TabPanel value="cancel">キャンセルの注文</TabPanel>
    </Tabs>
  )
}

const tabs = () => screen.getAllByRole('tab')
const visiblePanel = () => screen.getByRole('tabpanel')

describe('Tabs', () => {
  it('renders a named tablist with orientation and links tabs to panels', () => {
    render(<Orders />)
    const list = screen.getByRole('tablist', { name: '注文の表示' })
    expect(list).toHaveAttribute('aria-orientation', 'horizontal')
    const panels = screen.getAllByRole('tabpanel', { hidden: true })
    tabs().forEach((tab, i) => {
      expect(tab).toHaveAttribute('aria-controls', panels[i]!.id)
      expect(panels[i]).toHaveAttribute('aria-labelledby', tab.id)
    })
  })

  it('selects the first enabled tab by default with roving tabindex', () => {
    render(<Orders />)
    expect(tabs().map((t) => t.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false', 'false'])
    expect(tabs().map((t) => t.tabIndex)).toEqual([0, -1, -1, -1])
    expect(tabs()[2]).toHaveAttribute('aria-disabled', 'true')
    expect(visiblePanel()).toHaveTextContent('すべての注文')
    expect(visiblePanel()).toHaveAttribute('tabindex', '0')
  })

  it('uses defaultValue and falls back to the first enabled tab for unknown values', () => {
    const { unmount } = render(<Orders defaultValue="cancel" />)
    expect(visiblePanel()).toHaveTextContent('キャンセルの注文')
    unmount()
    render(<Orders defaultValue="nope" />)
    expect(visiblePanel()).toHaveTextContent('すべての注文')
  })

  it('switches on click and calls onValueChange; disabled tabs cannot be selected', async () => {
    const onValueChange = vi.fn()
    render(<Orders onValueChange={onValueChange} />)
    await userEvent.click(tabs()[1]!)
    expect(onValueChange).toHaveBeenCalledWith('open')
    expect(visiblePanel()).toHaveTextContent('未処理の注文')
    await userEvent.click(tabs()[2]!)
    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(visiblePanel()).toHaveTextContent('未処理の注文')
  })

  it('moves and activates with arrow keys (auto), skipping disabled, wrapping, Home/End', async () => {
    render(<Orders />)
    tabs()[0]!.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(tabs()[1]).toHaveFocus()
    expect(tabs()[1]).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowRight}')
    expect(tabs()[3]).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowRight}')
    expect(tabs()[0]).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowLeft}')
    expect(tabs()[3]).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{Home}')
    expect(tabs()[0]).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{End}')
    expect(tabs()[3]).toHaveAttribute('aria-selected', 'true')
    expect(tabs()[3]).toHaveFocus()
  })

  it('manual activation moves focus only and selects with Enter / Space', async () => {
    const onValueChange = vi.fn()
    render(<Orders activation="manual" onValueChange={onValueChange} />)
    tabs()[0]!.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(tabs()[1]).toHaveFocus()
    expect(tabs()[1]!.tabIndex).toBe(0)
    expect(tabs()[0]!.tabIndex).toBe(-1)
    expect(visiblePanel()).toHaveTextContent('すべての注文')
    await userEvent.keyboard('{Enter}')
    expect(visiblePanel()).toHaveTextContent('未処理の注文')
    await userEvent.keyboard('{ArrowRight}{ }')
    expect(visiblePanel()).toHaveTextContent('キャンセルの注文')
    expect(onValueChange.mock.calls).toEqual([['open'], ['cancel']])
  })

  it('uses up/down arrows when vertical', async () => {
    render(<Orders orientation="vertical" />)
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical')
    tabs()[0]!.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(tabs()[0]).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowDown}')
    expect(tabs()[1]).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowUp}')
    expect(tabs()[0]).toHaveAttribute('aria-selected', 'true')
  })

  it('tabs from the selected tab into the panel', async () => {
    render(<Orders defaultValue="open" />)
    tabs()[1]!.focus()
    await userEvent.tab()
    expect(visiblePanel()).toHaveFocus()
  })

  it('follows the controlled value', async () => {
    function Controlled() {
      const [value, setValue] = useState('cancel')
      return (
        <>
          <button onClick={() => setValue('open')}>外から変更</button>
          <Orders value={value} onValueChange={setValue} />
        </>
      )
    }
    render(<Controlled />)
    expect(visiblePanel()).toHaveTextContent('キャンセルの注文')
    await userEvent.click(screen.getByRole('button', { name: '外から変更' }))
    expect(visiblePanel()).toHaveTextContent('未処理の注文')
    await userEvent.click(tabs()[0]!)
    expect(visiblePanel()).toHaveTextContent('すべての注文')
  })

  it('does not change selection when controlled value is not updated', async () => {
    render(<Orders value="all" />)
    await userEvent.click(tabs()[1]!)
    expect(visiblePanel()).toHaveTextContent('すべての注文')
  })

  it('applies selected styling, root attributes, className and forwards ref', () => {
    const ref = createRef<HTMLDivElement>()
    render(<Orders ref={ref} className="my-tabs" />)
    expect(ref.current).toHaveAttribute('data-jimble', 'tabs')
    expect(ref.current).toHaveClass('jimble', 'my-tabs')
    expect(tabs()[0]).toHaveAttribute('data-selected')
    expect(tabs()[0]!.className).toContain('jb:text-fg-accent')
    expect(tabs()[1]!.className).toContain('jb:text-fg-muted')
  })

  it('encodes values with spaces into valid ids', () => {
    render(
      <Tabs label="x">
        <TabList>
          <Tab value="a b">A</Tab>
        </TabList>
        <TabPanel value="a b">P</TabPanel>
      </Tabs>,
    )
    expect(screen.getByRole('tab').id).not.toContain(' ')
    expect(screen.getByRole('tab')).toHaveAttribute('aria-controls', screen.getByRole('tabpanel').id)
  })

  it('keeps nested tabs independent', async () => {
    render(
      <Tabs label="外">
        <TabList>
          <Tab value="o1">外1</Tab>
          <Tab value="o2">外2</Tab>
        </TabList>
        <TabPanel value="o1">
          <Tabs label="内">
            <TabList>
              <Tab value="i1">内1</Tab>
              <Tab value="i2">内2</Tab>
            </TabList>
            <TabPanel value="i1">内パネル1</TabPanel>
            <TabPanel value="i2">内パネル2</TabPanel>
          </Tabs>
        </TabPanel>
        <TabPanel value="o2">外パネル2</TabPanel>
      </Tabs>,
    )
    const inner = screen.getByRole('tab', { name: '内1' })
    inner.focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: '内2' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: '外1' })).toHaveAttribute('aria-selected', 'true')
  })

  it('throws when Tab is used outside Tabs', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Tab value="x">x</Tab>)).toThrow(/Tabs/)
    spy.mockRestore()
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <div>
        <Orders />
        <Orders orientation="vertical" activation="manual" label="縦" />
      </div>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
