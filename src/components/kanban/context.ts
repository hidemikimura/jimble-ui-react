// Kanban・KanbanColumn・KanbanCard が共有する文脈と、DOM から並びを読む道具（公開しない）。
import { createContext, useContext } from 'react'

export const COLUMN_SELECTOR = '[data-jimble="kanban-column"]'
export const CARD_SELECTOR = '[data-jimble="kanban-card"]'
const ROOT_SELECTOR = '[data-jimble="kanban"]'

/** DOM から読んだ並び（列の value と、その中のカードの value） */
export interface KanbanLayout {
  columns: { value: string; cards: string[] }[]
}

/** ドラッグ中の挿入位置の表示 */
export interface KanbanDropState {
  /** ドラッグしているカード */
  card: string
  /** ポインターの下の列 */
  column: string
  /** この前に入る（無ければ列の末尾） */
  before: string | undefined
}

export interface KanbanContextValue {
  readonly: boolean
  /** フォーカスの入口のカード */
  active: string | undefined
  /** 移動先を選んでいるカード */
  moving: string | undefined
  drop: KanbanDropState | undefined
  layout: KanbanLayout
  /** 移動ボタン: 移動先の選択を始める・やめる */
  toggleMove(card: string): void
  /** 「ここに移動」: column の、before の前（無ければ末尾）へ動かす */
  moveTo(column: string, before: string | undefined): void
}

export const KanbanContext = createContext<KanbanContextValue | null>(null)

export function useKanbanContext(): KanbanContextValue | null {
  return useContext(KanbanContext)
}

/** root（data-jimble="kanban"）の列。入れ子のカンバンの列は含めない */
export function columnsOf(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(COLUMN_SELECTOR)].filter(
    (c) => c.parentElement?.closest(ROOT_SELECTOR) === root,
  )
}

/** 列のカード */
export function cardsOf(column: HTMLElement): HTMLElement[] {
  return [...column.querySelectorAll<HTMLElement>(CARD_SELECTOR)].filter(
    (c) => c.parentElement?.closest(COLUMN_SELECTOR) === column,
  )
}

export const valueOf = (el: Element): string => el.getAttribute('data-value') ?? ''

export function readLayout(root: HTMLElement): KanbanLayout {
  return {
    columns: columnsOf(root).map((c) => ({ value: valueOf(c), cards: cardsOf(c).map(valueOf) })),
  }
}

export function findColumn(root: HTMLElement, value: string): HTMLElement | undefined {
  return columnsOf(root).find((c) => valueOf(c) === value)
}

export function findCard(root: HTMLElement, value: string): HTMLElement | undefined {
  return columnsOf(root)
    .flatMap(cardsOf)
    .find((c) => valueOf(c) === value)
}

/** カードの列 */
export function columnOfCard(root: HTMLElement, card: HTMLElement): HTMLElement | undefined {
  const column = card.parentElement?.closest<HTMLElement>(COLUMN_SELECTOR)
  return column && columnsOf(root).includes(column) ? column : undefined
}

/** イベントの対象を含む、このボードのカード */
export function cardFromTarget(root: HTMLElement, target: EventTarget | null): HTMLElement | undefined {
  const card = target instanceof Element ? target.closest<HTMLElement>(CARD_SELECTOR) : null
  return card && columnOfCard(root, card) ? card : undefined
}

/** 通知に使うカードの名前（label、無ければ中身の文字の先頭 60 文字） */
export function cardTitle(card: HTMLElement): string {
  const label = card.getAttribute('data-label')
  if (label) return label
  const content = card.querySelector('[data-part="content"]') ?? card
  return (content.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60)
}

/** 通知に使う列の名前（見出し、無ければ value） */
export function columnTitle(column: HTMLElement): string {
  return column.getAttribute('data-heading') || valueOf(column)
}

export const isLocked = (card: HTMLElement): boolean => card.hasAttribute('data-locked')

export function sameLayout(a: KanbanLayout, b: KanbanLayout): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}
