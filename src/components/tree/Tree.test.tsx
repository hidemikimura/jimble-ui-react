import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Field } from '../field'
import { Tree, TreeItem, type TreeProps } from '.'

const ITEMS = (
  <>
      <TreeItem label="食品" value="food" defaultExpanded>
        <TreeItem label="野菜" value="veg" />
        <TreeItem label="果物" value="fruit">
          <TreeItem label="りんご" value="apple" />
          <TreeItem label="みかん" value="orange" />
        </TreeItem>
      </TreeItem>
      <TreeItem label="家電" value="appliance" />
  </>
)

function setup(props: Partial<TreeProps> = {}, children = ITEMS) {
  const user = userEvent.setup()
  const utils = render(
    <form data-testid="form">
      <Tree aria-label="カテゴリ" {...props}>
        {children}
      </Tree>
      <input aria-label="次" />
    </form>,
  )
  const form = utils.getByTestId('form') as HTMLFormElement
  const tree = screen.getByRole('tree')
  const item = (v: string) => tree.querySelector<HTMLElement>(`[role="treeitem"][data-value="${v}"]`)!
  const row = (v: string) => item(v).querySelector<HTMLElement>(':scope > [data-part="row"]')!
  const toggle = (v: string) => row(v).querySelector<HTMLElement>('[data-tree-toggle]')!
  const visibleLabels = () =>
    [...tree.querySelectorAll<HTMLElement>('[role="treeitem"]')]
      .filter((el) => !el.closest('[hidden]'))
      .map((el) => el.querySelector(':scope > [data-part="row"] [data-part="label"]')!.textContent)
  const focus = (v: string) => act(() => item(v).focus())
  return { ...utils, user, form, tree, item, row, toggle, visibleLabels, focus }
}

describe('Tree: structure and roles', () => {
  it('renders role="tree" and treeitems with level, position and set size', () => {
    const { tree, item } = setup()
    expect(tree).toHaveAttribute('role', 'tree')
    expect(item('apple')).toHaveAttribute('aria-level', '3')
    expect(item('apple')).toHaveAttribute('aria-posinset', '1')
    expect(item('apple')).toHaveAttribute('aria-setsize', '2')
    expect(item('appliance')).toHaveAttribute('aria-level', '1')
    expect(item('appliance')).toHaveAttribute('aria-posinset', '2')
    expect(screen.getByRole('treeitem', { name: '野菜' })).toBe(item('veg'))
  })

  it('puts aria-expanded and a group only on items with children', () => {
    const { item } = setup()
    expect(item('food')).toHaveAttribute('aria-expanded', 'true')
    expect(item('fruit')).toHaveAttribute('aria-expanded', 'false')
    expect(item('veg')).not.toHaveAttribute('aria-expanded')
    expect(item('veg').querySelector('[role="group"]')).toBeNull()
    expect(item('fruit').querySelector('[role="group"]')).not.toBeNull()
  })

  it('toggles with the chevron and calls onExpand / onCollapse', async () => {
    const events: string[] = []
    const { user, toggle, visibleLabels } = setup({
      onExpand: (v) => events.push(`+${v}`),
      onCollapse: (v) => events.push(`-${v}`),
    })
    expect(visibleLabels()).toEqual(['食品', '野菜', '果物', '家電'])
    await user.click(toggle('fruit'))
    expect(visibleLabels()).toEqual(['食品', '野菜', '果物', 'りんご', 'みかん', '家電'])
    await user.click(toggle('food'))
    expect(visibleLabels()).toEqual(['食品', '家電'])
    expect(events).toEqual(['+fruit', '-food'])
  })

  it('draws guides and indents children', () => {
    const { item } = setup({ guides: true })
    const group = item('food').querySelector('[role="group"]')!
    expect(group).toHaveAttribute('data-guides')
    expect(group.className).toContain('--jimble-tree-indent')
  })
})

describe('Tree: keyboard (APG)', () => {
  it('has a single tab stop and moves through visible items with arrows', async () => {
    const { user, tree, item, focus } = setup()
    expect(tree.querySelectorAll('[tabindex="0"]')).toHaveLength(1)
    expect(item('food')).toHaveAttribute('tabindex', '0')
    focus('food')
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(item('veg'))
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(item('fruit'))
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(item('appliance'))
    await user.keyboard('{ArrowUp}')
    expect(document.activeElement).toBe(item('fruit'))
    expect(item('fruit')).toHaveAttribute('tabindex', '0')
    expect(item('food')).toHaveAttribute('tabindex', '-1')
  })

  it('expands with Right, enters the first child, goes to parent with Left, collapses with Left', async () => {
    const { user, item, focus } = setup()
    focus('fruit')
    await user.keyboard('{ArrowRight}')
    expect(item('fruit')).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(item('apple'))
    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(item('fruit'))
    await user.keyboard('{ArrowLeft}')
    expect(item('fruit')).toHaveAttribute('aria-expanded', 'false')
  })

  it('supports Home / End, typeahead and * to expand siblings', async () => {
    const { user, item, focus } = setup()
    focus('veg')
    await user.keyboard('{End}')
    expect(document.activeElement).toBe(item('appliance'))
    await user.keyboard('{Home}')
    expect(document.activeElement).toBe(item('food'))
    fireEvent.keyDown(item('food'), { key: '家' })
    expect(document.activeElement).toBe(item('appliance'))
    focus('veg')
    await user.keyboard('*')
    expect(item('fruit')).toHaveAttribute('aria-expanded', 'true')
  })

  it('ignores typeahead while composing with an IME', () => {
    const { item, focus } = setup()
    focus('food')
    fireEvent.keyDown(item('food'), { key: '家', isComposing: true })
    expect(document.activeElement).toBe(item('food'))
  })

  it('moves focus to the collapsed item when focus was inside it', async () => {
    const { user, item, focus } = setup()
    focus('veg')
    await user.click(item('food').querySelector<HTMLElement>('[data-tree-toggle]')!)
    expect(document.activeElement).toBe(item('food'))
  })
})

describe('Tree: single selection', () => {
  it('selects with click and Enter, updating aria-selected and calling onValueChange', async () => {
    const onValueChange = vi.fn()
    const { user, row, item } = setup({ selection: 'single', onValueChange })
    await user.click(row('veg'))
    expect(item('veg')).toHaveAttribute('aria-selected', 'true')
    expect(item('veg')).toHaveAttribute('data-selected')
    expect(item('food')).toHaveAttribute('aria-selected', 'false')
    await user.keyboard('{ArrowDown}{Enter}')
    expect(item('fruit')).toHaveAttribute('aria-selected', 'true')
    expect(item('veg')).toHaveAttribute('aria-selected', 'false')
    expect(onValueChange.mock.calls).toEqual([[['veg']], [['fruit']]])
  })

  it('uses defaultValue and makes the selected item the tab stop', () => {
    const { item } = setup({ selection: 'single', defaultValue: ['veg'] })
    expect(item('veg')).toHaveAttribute('tabindex', '0')
  })

  it('does not select disabled items but still lets them be focused', async () => {
    const onValueChange = vi.fn()
    const children = (
      <>
        <TreeItem label="野菜" value="veg" disabled />
        <TreeItem label="家電" value="appliance" />
      </>
    )
    const { user, row, item } = setup({ selection: 'single', onValueChange }, children)
    await user.click(row('veg'))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(item('veg')).toHaveAttribute('aria-disabled', 'true')
    expect(document.activeElement).toBe(item('veg'))
  })

  it('toggles expansion on row click when selection is none', async () => {
    const { user, row, item } = setup()
    await user.click(row('fruit'))
    expect(item('fruit')).toHaveAttribute('aria-expanded', 'true')
    expect(item('fruit')).not.toHaveAttribute('aria-selected')
  })

  it('supports controlled value and expanded', async () => {
    function Controlled() {
      const [value, setValue] = useState<readonly string[]>(['veg'])
      const [expanded, setExpanded] = useState<readonly string[]>(['food'])
      return (
        <>
          <Tree
            aria-label="カテゴリ"
            selection="single"
            value={value}
            onValueChange={setValue}
            expanded={expanded}
            onExpandedChange={setExpanded}
          >
            {ITEMS}
          </Tree>
          <output data-testid="out">{`${value.join()}|${expanded.join()}`}</output>
        </>
      )
    }
    const user = userEvent.setup()
    render(<Controlled />)
    await user.click(screen.getByRole('treeitem', { name: '家電' }).firstElementChild!)
    await user.keyboard('{ArrowUp}{ArrowRight}')
    expect(screen.getByTestId('out')).toHaveTextContent('appliance|food,fruit')
  })
})

describe('Tree: multiple (checkboxes)', () => {
  it('marks the tree multiselectable and checks all descendants with the parent', async () => {
    const { user, tree, item, focus } = setup({ selection: 'multiple' })
    expect(tree).toHaveAttribute('aria-multiselectable', 'true')
    expect(item('food')).toHaveAttribute('aria-checked', 'false')
    focus('food')
    await user.keyboard(' ')
    for (const v of ['food', 'veg', 'fruit', 'apple', 'orange']) expect(item(v)).toHaveAttribute('aria-checked', 'true')
    expect(item('appliance')).toHaveAttribute('aria-checked', 'false')
  })

  it('shows mixed for partial children and recomputes ancestors', async () => {
    const { user, row, item, toggle } = setup({ selection: 'multiple' })
    await user.click(row('veg'))
    expect(item('food')).toHaveAttribute('aria-checked', 'mixed')
    expect(item('food')).toHaveAttribute('data-mixed')
    await user.click(toggle('fruit'))
    await user.click(row('apple'))
    await user.click(row('orange'))
    expect(item('fruit')).toHaveAttribute('aria-checked', 'true')
    expect(item('food')).toHaveAttribute('aria-checked', 'true')
    await user.click(row('apple'))
    expect(item('fruit')).toHaveAttribute('aria-checked', 'mixed')
    expect(item('food')).toHaveAttribute('aria-checked', 'mixed')
  })

  it('reports all checked values, or only leaves with checkedValues="leaves"', async () => {
    const onValueChange = vi.fn()
    const all = setup({ selection: 'multiple', onValueChange })
    await all.user.click(all.row('food'))
    expect(onValueChange).toHaveBeenLastCalledWith(['food', 'veg', 'fruit', 'apple', 'orange'])
    all.unmount()
    const leaves = setup({ selection: 'multiple', checkedValues: 'leaves', onValueChange })
    await leaves.user.click(leaves.row('food'))
    expect(onValueChange).toHaveBeenLastCalledWith(['veg', 'apple', 'orange'])
  })

  it('normalizes the initial value with parent-child propagation', () => {
    const { item, form } = setup({ selection: 'multiple', defaultValue: ['fruit', 'veg'], name: 'cat' })
    expect(item('apple')).toHaveAttribute('aria-checked', 'true')
    expect(item('food')).toHaveAttribute('aria-checked', 'true')
    expect(new FormData(form).getAll('cat')).toEqual(['food', 'veg', 'fruit', 'apple', 'orange'])
  })

  it('keeps a checked disabled descendant when unchecking its parent', async () => {
    const children = (
      <TreeItem label="食品" value="food" defaultExpanded>
        <TreeItem label="野菜" value="veg" disabled />
        <TreeItem label="果物" value="fruit" />
      </TreeItem>
    )
    const { user, row, item } = setup({ selection: 'multiple', defaultValue: ['veg'] }, children)
    expect(item('food')).toHaveAttribute('aria-checked', 'mixed')
    await user.click(row('food'))
    expect(item('food')).toHaveAttribute('aria-checked', 'true')
    await user.click(row('food'))
    expect(item('veg')).toHaveAttribute('aria-checked', 'true')
    expect(item('fruit')).toHaveAttribute('aria-checked', 'false')
    expect(item('food')).toHaveAttribute('aria-checked', 'mixed')
  })
})

describe('Tree: forms and Field', () => {
  it('submits values under name and resets to defaultValue', async () => {
    const { user, row, form } = setup({ selection: 'multiple', name: 'cat', defaultValue: ['veg'] })
    expect(new FormData(form).getAll('cat')).toEqual(['veg'])
    await user.click(row('veg'))
    await user.click(row('food'))
    expect(new FormData(form).getAll('cat')).toEqual(['food', 'veg', 'fruit', 'apple', 'orange'])
    act(() => form.reset())
    await act(() => new Promise((r) => setTimeout(r, 10)))
    expect(new FormData(form).getAll('cat')).toEqual(['veg'])
  })

  it('is required (one or more), takes its name from Field and shows the message after submit', () => {
    const { container } = render(
      <form>
        <Field label="カテゴリ" required hint="1 つ選びます">
          <Tree name="cat" selection="single">
            {ITEMS}
          </Tree>
        </Field>
      </form>,
    )
    const form = container.querySelector('form')!
    const tree = screen.getByRole('tree', { name: 'カテゴリ' })
    expect(tree).toHaveAttribute('aria-required', 'true')
    expect(tree).toHaveAccessibleDescription('1 つ選びます')
    expect(form.checkValidity()).toBe(false)
    act(() => void form.reportValidity())
    expect(screen.getByText('いずれかを選択してください')).toBeInTheDocument()
    expect(tree).toHaveAttribute('aria-invalid', 'true')
    fireEvent.click(screen.getByRole('treeitem', { name: '野菜' }).firstElementChild!)
    expect(form.checkValidity()).toBe(true)
    expect(screen.queryByText('いずれかを選択してください')).not.toBeInTheDocument()
  })

  it('shows the message after focus leaves the tree', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Field label="カテゴリ" required>
          <Tree selection="single">{ITEMS}</Tree>
        </Field>
        <input aria-label="次" />
      </>,
    )
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('treeitem', { name: '食品' }))
    await user.keyboard('{ArrowDown}')
    expect(screen.queryByText('いずれかを選択してください')).not.toBeInTheDocument()
    await user.tab()
    expect(screen.getByText('いずれかを選択してください')).toBeInTheDocument()
  })
})

describe('Tree: lazy loading', () => {
  function LazyTree(props: Partial<TreeProps> & { onLoad?: (v: string) => void }) {
    const { onLoad, ...rest } = props
    const [kids, setKids] = useState<string[] | null>(null)
    return (
      <>
        <Tree aria-label="組織" selection="multiple" {...rest} onExpand={(v) => onLoad?.(v)}>
          <TreeItem label="東京本社" value="hq" lazy={kids === null}>
            {kids?.map((k) => <TreeItem key={k} label={k} value={k} />)}
          </TreeItem>
        </Tree>
        <button type="button" onClick={() => setKids(['sales', 'dev'])}>
          load
        </button>
      </>
    )
  }

  it('shows an expand toggle without children, calls onExpand and is busy until children arrive', async () => {
    const onLoad = vi.fn()
    const user = userEvent.setup()
    render(<LazyTree onLoad={onLoad} />)
    const hq = screen.getByRole('treeitem', { name: '東京本社' })
    expect(hq).toHaveAttribute('aria-expanded', 'false')
    act(() => hq.focus())
    await user.keyboard('{ArrowRight}')
    expect(onLoad).toHaveBeenCalledWith('hq')
    expect(hq).toHaveAttribute('aria-busy', 'true')
    await user.click(screen.getByRole('button', { name: 'load' }))
    expect(hq).not.toHaveAttribute('aria-busy')
    expect(screen.getByRole('treeitem', { name: 'sales' })).toHaveAttribute('aria-level', '2')
  })

  it('lets lazily loaded children inherit a checked parent', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <LazyTree name="org" defaultValue={['hq']} />
      </form>,
    )
    const form = container.querySelector('form')!
    expect(new FormData(form).getAll('org')).toEqual(['hq'])
    await user.click(screen.getByRole('button', { name: 'load' }))
    expect(screen.getByRole('treeitem', { name: 'sales', hidden: true })).toHaveAttribute('aria-checked', 'true')
    expect(new FormData(form).getAll('org')).toEqual(['hq', 'sales', 'dev'])
  })
})

describe('Tree: misc', () => {
  it('applies className, classNames (tree-wide and per item) and forwards ref', () => {
    const ref = createRef<HTMLUListElement>()
    const children = (
      <>
        <TreeItem label="a" className="item-x" classNames={{ label: 'own-label' }} />
        <TreeItem label="b" icon={<span data-testid="icon">i</span>} end={<span>3</span>} />
      </>
    )
    const { tree, item } = setup({ ref, className: 'tree-x', classNames: { base: 'base-x', row: 'row-x' } }, children)
    expect(ref.current).toBe(tree)
    expect(tree).toHaveClass('jimble', 'tree-x', 'base-x')
    expect(item('a')).toHaveClass('item-x')
    expect(item('a').querySelector('[data-part="row"]')).toHaveClass('row-x')
    expect(item('a').querySelector('[data-part="label"]')).toHaveClass('own-label')
    expect(item('b').querySelector('[data-part="icon"]')).toContainElement(screen.getByTestId('icon'))
    expect(item('b').querySelector('[data-part="end"]')).toHaveTextContent('3')
    expect(screen.getByRole('treeitem', { name: 'b' })).toBe(item('b'))
  })

  it('removes the tab stop and blocks selection when disabled', async () => {
    const onValueChange = vi.fn()
    const { user, tree, row } = setup({ selection: 'single', disabled: true, onValueChange })
    expect(tree).toHaveAttribute('aria-disabled', 'true')
    expect(tree.querySelectorAll('[tabindex="0"]')).toHaveLength(0)
    await user.click(row('veg'))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  for (const selection of ['none', 'single', 'multiple'] as const) {
    it(`has no axe violations (selection="${selection}", partly expanded)`, async () => {
      const { container, user, toggle } = setup({ selection, guides: true, defaultValue: ['veg'] })
      await user.click(toggle('fruit'))
      expect(await axe(container)).toHaveNoViolations()
    })
  }
})
