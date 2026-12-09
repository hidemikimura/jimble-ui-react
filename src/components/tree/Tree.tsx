import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { cx } from '../../internal/cx'
import { warn } from '../../internal/env'
import { useFieldControl } from '../../internal/field-context'
import { useFormReset, useMergedRef } from '../../internal/form-helpers'
import { useIme } from '../../internal/ime'
import { Typeahead } from '../../internal/typeahead'
import { useControllableState } from '../../internal/use-controllable'
import { TREE } from './tree-classes'
import {
  buildIndex,
  checkedFrom,
  checkStateOf,
  isExpandable,
  toggleChecked,
  valuesOf,
  visibleOf,
  type TreeCheckedValues,
  type TreeSelection,
} from './tree-model'
import { TreeContext, TreeItem, type TreeContextValue, type TreeItemPart } from './TreeItem'

export type TreePart = 'base' | TreeItemPart

type NativeListProps = Omit<ComponentPropsWithRef<'ul'>, 'defaultValue' | 'onChange' | 'role' | 'children'>

export interface TreeProps extends NativeListProps {
  /** 選び方。none（既定。開閉だけ）・single（1 つ）・multiple（チェックボックスで付け外し。親子が連動する） */
  selection?: TreeSelection
  /** 選ばれている・付いている値（制御）。multiple で checkedValues="leaves" なら子の無い項目だけ */
  value?: readonly string[]
  /** 最初の値（非制御）。フォームの reset でもこの値に戻る */
  defaultValue?: readonly string[]
  /** 選択が変わったとき（元の jimble-selection-change。新しい値の配列） */
  onValueChange?: (values: string[]) => void
  /** multiple の値に入れる項目。all（既定。付いている項目すべて）・leaves（子の無い項目だけ） */
  checkedValues?: TreeCheckedValues
  /** 開いている項目の値（制御） */
  expanded?: readonly string[]
  /** 最初に開いている項目の値（非制御）。省略すると、TreeItem の defaultExpanded が付いた項目 */
  defaultExpanded?: readonly string[]
  /** 開閉が変わったとき（開いている項目の値の配列） */
  onExpandedChange?: (expanded: string[]) => void
  /** 項目を開いたとき（元の jimble-expand）。lazy の項目なら、ここで子を読み込む */
  onExpand?: (value: string) => void
  /** 項目を閉じたとき（元の jimble-collapse） */
  onCollapse?: (value: string) => void
  /** 階層の線を描く */
  guides?: boolean
  /** 送信するときの名前。値を 1 件ずつ同じ名前で送る */
  name?: string
  /** 属するフォームの id（ネイティブの form 属性） */
  form?: string
  /** 必須（1 つ以上）。Field の中では Field の required も効く */
  required?: boolean
  /** 木全体を無効にする */
  disabled?: boolean
  /** エラー表示にする（Field の中では自動） */
  invalid?: boolean
  /** 内部の要素に足すクラス（元の ::part() の代わり）。項目の部分はすべての項目に付く */
  classNames?: Partial<Record<TreePart, string>>
  /** 項目（TreeItem）。直接の子（Fragment・配列は可）だけを項目として扱う */
  children?: ReactNode
}

const NO_VALUES: readonly string[] = []

/**
 * 開閉できる階層の一覧（WAI-ARIA の Tree View パターン）。商品カテゴリ・部署・フォルダなど、
 * データの階層を見て選ぶのに使う（ページの移動には SidebarNav の NavGroup）。項目は `TreeItem` を入れ子で書く。
 *
 * - キー操作: ↓↑ で表示中の項目を移動、→ で開く・最初の子へ、← で閉じる・親へ、Home / End、
 *   Enter / Space で選ぶ（multiple は付け外し）、文字で先頭一致の項目へ（IME の変換中は除く）、`*` で同じ階層をすべて開く。
 * - ロービング tabindex: Tab で入るのは 1 項目だけ（選ばれている項目、無ければ最初の項目）。
 * - 子を後から読み込む項目には `lazy` を付ける。開くと `onExpand` が呼ばれ、子が足されるまで読み込み中（aria-busy）になる
 *   （子が無いと分かったら `lazy` を外す）。
 * - `name` を付けると、値を hidden input で 1 件ずつ送る。`required` は 1 つ以上。ラベルは Field か `aria-label`。
 *
 * @cssprop [--jimble-tree-indent=1.25rem] - 階層ごとの字下げ
 */
export function Tree(props: TreeProps) {
  const {
    selection = 'none',
    value: valueProp,
    defaultValue = NO_VALUES,
    onValueChange,
    checkedValues = 'all',
    expanded: expandedProp,
    defaultExpanded,
    onExpandedChange,
    onExpand,
    onCollapse,
    guides = false,
    name,
    form,
    required,
    disabled = false,
    invalid: invalidProp,
    classNames,
    className,
    children,
    id: idProp,
    ref,
    onKeyDown,
    onFocus,
    onBlur,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    'aria-describedby': ariaDescribedby,
    ...rest
  } = props
  const ime = useIme()
  const typeahead = useMemo(() => new Typeahead(), [])
  const fieldCtl = useFieldControl({
    id: idProp,
    required,
    describedBy: ariaDescribedby,
    invalid: invalidProp,
    missing: 'choice',
  })
  const index = useMemo(() => buildIndex(children, TreeItem), [children])
  useEffect(() => {
    if (index.duplicates.length) warn('Tree', `値が重複しています: ${index.duplicates.join(', ')}`)
  }, [index])

  const [expandedList, setExpandedList] = useControllableState<readonly string[]>(
    expandedProp,
    defaultExpanded ?? index.order.filter((v) => index.nodes.get(v)?.defaultExpanded),
    onExpandedChange as ((next: readonly string[]) => void) | undefined,
  )
  const [rawValue, setRawValue] = useControllableState<readonly string[]>(
    valueProp,
    defaultValue,
    onValueChange as ((next: readonly string[]) => void) | undefined,
  )
  const [activeValue, setActiveValue] = useState<string | undefined>(undefined)
  const rootRef = useRef<HTMLUListElement | null>(null)
  const carrierRef = useRef<HTMLSelectElement | null>(null)
  const mergedRef = useMergedRef(rootRef, ref)

  const expanded = new Set(expandedList)
  const checked = checkedFrom(index, rawValue, selection)
  const values = valuesOf(index, checked, selection, checkedValues)
  const valuesKey = values.join('\0')
  const visible = visibleOf(index, expanded)
  const checkState = (v: string) => checkStateOf(index, checked, v)

  // Tab で入る先: 最後にフォーカスした項目（表示中なら）。無ければ選ばれている項目、それも無ければ最初の項目
  const tabStop =
    activeValue !== undefined && visible.includes(activeValue)
      ? activeValue
      : (visible.find((v) => checked.has(v) || (selection === 'multiple' && checkState(v) === 'mixed')) ?? visible[0])

  // ---- フォーカス -------------------------------------------------------------------------------
  const itemElement = (v: string) =>
    [...(rootRef.current?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])].find((el) => el.dataset.value === v)
  const focusItem = (v: string | undefined) => {
    if (v === undefined) return
    setActiveValue(v)
    itemElement(v)?.focus()
  }
  const itemOf = (target: EventTarget | null) => {
    const el = (target as Element | null)?.closest<HTMLElement>('[role="treeitem"]')
    return el && rootRef.current?.contains(el) ? el.dataset.value : undefined
  }

  // ---- 開閉 -------------------------------------------------------------------------------------
  const setManyExpanded = (targets: readonly string[], open: boolean) => {
    const changing = targets.filter((v) => isExpandable(index.nodes.get(v)) && expanded.has(v) !== open)
    if (!changing.length) return
    const next = open ? [...expandedList, ...changing] : expandedList.filter((v) => !changing.includes(v))
    setExpandedList(next)
    for (const v of changing) {
      if (open) onExpand?.(v)
      else {
        // 閉じた項目の子孫にフォーカスがあれば、閉じた項目へ移す
        const el = itemElement(v)
        const focused = document.activeElement
        if (el && focused && focused !== el && el.contains(focused)) focusItem(v)
        onCollapse?.(v)
      }
    }
  }
  const setOneExpanded = (v: string, open: boolean) => setManyExpanded([v], open)

  // ---- 選ぶ -------------------------------------------------------------------------------------
  /** 項目を選ぶ（single）・付け外しする（multiple） */
  const activate = (v: string) => {
    if (disabled || selection === 'none' || index.nodes.get(v)?.disabled) return
    if (selection === 'single') {
      if (checked.has(v)) return
      setRawValue([v])
      return
    }
    setRawValue(valuesOf(index, toggleChecked(index, checked, v), selection, checkedValues))
  }

  const onRowClick = (v: string) => {
    focusItem(v)
    // 選ばない木（selection="none"）の行は、開閉する
    if (selection === 'none' && isExpandable(index.nodes.get(v))) setOneExpanded(v, !expanded.has(v))
    else activate(v)
  }
  const onToggleClick = (v: string) => {
    focusItem(v)
    setOneExpanded(v, !expanded.has(v))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const v = itemOf(event.target)
    if (v === undefined) return
    const node = index.nodes.get(v)
    const at = visible.indexOf(v)
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        return focusItem(visible[at + 1])
      case 'ArrowUp':
        event.preventDefault()
        return focusItem(at > 0 ? visible[at - 1] : undefined)
      case 'Home':
        event.preventDefault()
        return focusItem(visible[0])
      case 'End':
        event.preventDefault()
        return focusItem(visible[visible.length - 1])
      case 'ArrowRight':
        event.preventDefault()
        if (!isExpandable(node)) return
        if (!expanded.has(v)) setOneExpanded(v, true)
        else focusItem(node?.kids[0])
        return
      case 'ArrowLeft':
        event.preventDefault()
        if (isExpandable(node) && expanded.has(v)) setOneExpanded(v, false)
        else focusItem(node?.parent)
        return
      case 'Enter':
      case ' ':
        if (ime.isComposing(event)) return
        event.preventDefault()
        activate(v)
        return
      case '*': {
        event.preventDefault()
        const siblings = node?.parent !== undefined ? (index.nodes.get(node.parent)?.kids ?? []) : index.roots
        setManyExpanded(siblings, true)
        return
      }
    }
    if (Typeahead.isChar(event) && !ime.isComposing(event)) {
      const hit = typeahead.match(event.key, visible, v, (x) => index.nodes.get(x)?.label ?? '')
      if (hit !== undefined) {
        event.preventDefault()
        focusItem(hit)
      }
    }
  }

  const handleFocus = (event: FocusEvent<HTMLUListElement>) => {
    onFocus?.(event)
    const v = itemOf(event.target)
    if (v !== undefined && v !== activeValue) setActiveValue(v)
  }

  // ---- フォーム（検証用の select・reset） -----------------------------------------------------------
  const carrierValue = values.length ? 'set' : ''
  useLayoutEffect(() => {
    const carrier = carrierRef.current
    if (carrier && carrier.value !== carrierValue) carrier.value = carrierValue
  })
  const { onValueChange: reportValue, touch } = fieldCtl
  useEffect(() => {
    const carrier = carrierRef.current
    if (carrier) reportValue(carrier, valuesKey ? valuesKey.split('\0') : [])
  }, [valuesKey, reportValue])
  useFormReset(carrierRef, (el) => el.form, valueProp !== undefined ? undefined : () => setRawValue([...defaultValue]))

  const handleBlur = (event: FocusEvent<HTMLUListElement>) => {
    onBlur?.(event)
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    const carrier = carrierRef.current
    if (carrier) touch(carrier, values)
  }
  const handleInvalid = (event: FormEvent<HTMLSelectElement>) => {
    // ブラウザ標準の吹き出しの代わりに、Field のエラーとして表示する
    if (fieldCtl.field) event.preventDefault()
    touch(event.currentTarget, values)
  }

  // ---- 描画 -------------------------------------------------------------------------------------
  const { base: baseClass, ...itemClassNames } = classNames ?? {}
  const ctx: TreeContextValue = {
    index,
    selection,
    guides,
    disabled,
    tabStop,
    isExpanded: (v) => expanded.has(v),
    isSelected: (v) => checked.has(v),
    checkState,
    onRowClick,
    onToggleClick,
    classNames: itemClassNames,
  }
  const isRequired = fieldCtl.controlProps.required ?? false
  const labelledBy = ariaLabelledby ?? (ariaLabel ? undefined : fieldCtl.field?.labelId)

  return (
    <>
      <ul
        {...rest}
        ref={mergedRef}
        id={fieldCtl.id}
        role="tree"
        data-jimble="tree"
        data-part="base"
        data-selection={selection}
        data-disabled={disabled || undefined}
        data-invalid={fieldCtl.invalid || undefined}
        aria-label={labelledBy ? undefined : ariaLabel}
        aria-labelledby={labelledBy}
        aria-multiselectable={selection === 'multiple' || undefined}
        aria-required={isRequired || undefined}
        aria-invalid={fieldCtl.controlProps['aria-invalid']}
        aria-disabled={disabled || undefined}
        aria-describedby={fieldCtl.controlProps['aria-describedby']}
        className={cx(TREE, baseClass, className)}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        {...ime.handlers}
      >
        <TreeContext.Provider value={ctx}>{children}</TreeContext.Provider>
      </ul>
      {name
        ? values.map((v) => <input key={v} type="hidden" name={name} value={v} form={form} disabled={disabled} />)
        : null}
      <select
        ref={carrierRef}
        tabIndex={-1}
        aria-hidden="true"
        className="jb:sr-only"
        form={form}
        disabled={disabled}
        required={isRequired || undefined}
        defaultValue=""
        onInvalid={handleInvalid}
      >
        <option value="" />
        <option value="set">set</option>
      </select>
    </>
  )
}
