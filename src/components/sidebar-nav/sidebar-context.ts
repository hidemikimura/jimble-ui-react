import { createContext, isValidElement, useContext, type ReactNode } from 'react'

/**
 * サイドバーを「アイコンだけの細い表示（compact）」にしているか。公開 API ではない。
 * AppShell が細い表示（のぞき見していない間）に true を渡し、SidebarNav が自分の compact で上書きして
 * 中の NavItem / NavGroup へ伝える（元は app-shell → sidebar-nav → 項目へプロパティで配っていた）。
 * undefined は「どこからも指定されていない」。
 */
export const SidebarCompactContext = createContext<boolean | undefined>(undefined)

/** 最寄りの compact の状態（指定が無ければ false） */
export function useSidebarCompact(): boolean {
  return useContext(SidebarCompactContext) ?? false
}

/** ReactNode から、読める文字だけを取り出す（細い表示の頭文字に使う） */
export function textOf(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children)
  return ''
}

/** 頭文字（サロゲートペア・絵文字も 1 文字として扱う） */
export function initialOf(text: string): string {
  return [...text.trim()][0] ?? ''
}
