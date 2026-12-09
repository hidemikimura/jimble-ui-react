---
title: jimble-ui-react
description: 管理画面向けの React UI コンポーネントライブラリ
---

管理画面向けに密度を詰めた、React 19 のコンポーネントです。ビルド済みの CSS を同梱しているので、Tailwind は不要です。Web Components 版の [jimble-ui](https://github.com/hidemikimura/jimble-ui) を React に移したもので、見た目・CSS 変数（`--jimble-*`）・アクセシビリティ・日本語の既定は元と同じです。

```bash
npm install @hidemikimura/jimble-ui-react
```

```tsx
import '@hidemikimura/jimble-ui-react/styles.css'
import { Button } from '@hidemikimura/jimble-ui-react'

export function SaveButton() {
  return <Button variant="primary">保存</Button>
}
```

## 使ってみる

::example button/variants

## 特長

- **CSS を 1 つ読み込むだけ。** 利用者に Tailwind は不要です。部品のクラスは接頭辞 `jb:` 付きで、アプリの Tailwind・CSS と衝突しません。ページ全体のリセットもしません。
- **React の書き方そのまま。** 値は制御（`value` + `onValueChange`）と非制御（`defaultValue`）の両方に対応し、差し込み口は `children` と `ReactNode` の props です。`ref` は普通の prop（React 19）です。TypeScript の型が付いています。
- **カスタマイズ** は CSS 変数 → `classNames`（内部の要素にクラスを足す）→ `data-part` / `data-*` のセレクタの順にできます。既製のテーマ・余白の 4 段階・ダークモード（`light-dark()`）もあります（[詳しく](guide/theming/)）。
- **アクセシビリティ** は WCAG 2.2 AA と WAI-ARIA Authoring Practices を目標にし、すべての部品を axe で自動テストしています（[詳しく](guide/accessibility/)）。
- **日本語が既定** で、辞書を差し替えれば他の言語にできます（英語の辞書を同梱）。IME の変換中の Enter / Esc で誤動作しません（[詳しく](guide/i18n/)）。
- **重い部品は別の入口。** CodeMirror 6 を使う CodeEditor は `@hidemikimura/jimble-ui-react/code-editor` から読み込むので、使わないアプリに CodeMirror は入りません。アイコンも `/icons` から使う分だけ読み込めます。
- 対応ブラウザは Chrome / Edge / Firefox / Safari の **最新 2 バージョン** です（Popover API、`<dialog>`、CSS Anchor Positioning を使います）。

## コンポーネント

| 分類         | コンポーネント                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 枠組み       | [AppShell](components/app-shell/) · [SidebarNav](components/sidebar-nav/) · [PageHeader](components/page-header/) · [Breadcrumb](components/breadcrumb/) · [Tabs](components/tabs/) · [Stack](components/stack/) · [Grid](components/grid/)                                                                                                                                                                                                                                                                                                                                                          |
| 表示         | [Card](components/card/) · [Badge](components/badge/) · [Tag](components/tag/) · [Avatar](components/avatar/) · [Alert](components/alert/) · [Banner](components/banner/) · [Spinner](components/spinner/) · [Progress](components/progress/) · [Skeleton](components/skeleton/) · [EmptyState](components/empty-state/) · [Stepper](components/stepper/) · [Icon](components/icon/) · [Table](components/table/) · [Tree](components/tree/) · [Kanban](components/kanban/) · [DescriptionList](components/description-list/) · [Pagination](components/pagination/)                                |
| 入力         | [Button](components/button/) · [Input](components/input/) · [Textarea](components/textarea/) · [Select](components/select/) · [Combobox](components/combobox/) · [DualListbox](components/dual-listbox/) · [FileInput](components/file-input/) · [DateInput](components/date-input/) · [ColorInput](components/color-input/) · [CodeEditor](components/code-editor/) · [Checkbox](components/checkbox/) · [RadioGroup](components/radio-group/) · [Switch](components/switch/) · [Field](components/field/) |
| オーバーレイ | [Dialog](components/dialog/) · [Drawer](components/drawer/) · [DropdownMenu](components/dropdown-menu/) · [Toast](components/toast/) · [Tooltip](components/tooltip/) · [Popover](components/popover/) · [CommandPalette](components/command-palette/)                                                                                                                                                                                                                                                                                                                                              |

ルーターは含みません。react-router などのリンクを、SidebarNav と Breadcrumb に差し込んで使います（[ルーターと組み合わせる](guide/routing/)）。

> 開発中（0.x）です。1.0 までは、マイナーバージョンが変わると互換性が壊れることがあります。
