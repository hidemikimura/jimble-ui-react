---
title: はじめに
order: 1
description: jimble-ui-react の導入方法と、共通の書き方
---

## インストール

```bash
npm install @hidemikimura/jimble-ui-react
```

React 19 以降が必要です（`react` と `react-dom` は peerDependencies）。開発中（0.x）なので、1.0 までは、マイナーバージョンが変わると互換性が壊れることがあります。`~0.1.0` のように範囲を狭めておくと安全です。

## 読み込み

アプリの入口で、CSS を 1 回だけ読み込みます。部品は名前を指定して import します（使わない部品はツリーシェイクされます）。

```tsx
// main.tsx など、アプリの入口
import '@hidemikimura/jimble-ui-react/styles.css'
```

```tsx
import { Button, Field, Input, Toaster, toast } from '@hidemikimura/jimble-ui-react'

export function App() {
  return (
    <>
      <Field label="氏名" hint="姓と名の間に空白" required>
        <Input name="name" />
      </Field>
      <Button variant="primary" onClick={() => toast.success('保存しました')}>
        保存
      </Button>
      <Toaster />
    </>
  )
}
```

- `styles.css` は部品の見た目だけを持ちます。ページ全体のリセット（Tailwind の preflight）はしないので、アプリの既存の CSS を壊しません。利用者に Tailwind は不要です。
- `toast()` を使うなら、アプリに `<Toaster />` を 1 つだけ置きます。置かないと通知は出ません（開発中はコンソールに警告が出ます）。

## 入口の一覧

| 入口                                            | 中身                                                                                   |
| ----------------------------------------------- | -------------------------------------------------------------------------------------- |
| `@hidemikimura/jimble-ui-react`                 | すべての部品と、`toast`・`setLocale` などの関数                                        |
| `@hidemikimura/jimble-ui-react/icons`           | アイコンの定義（`check`、`trash` など）。使う分だけ読み込めます                        |
| `@hidemikimura/jimble-ui-react/code-editor`     | [CodeEditor](../../components/code-editor/)。CodeMirror 6 を使うので、別の入口にしています |
| `@hidemikimura/jimble-ui-react/locales/en`      | 英語の辞書（[言語の切り替え](../i18n/)）                                               |
| `@hidemikimura/jimble-ui-react/styles.css`      | 部品の CSS（必須）                                                                     |
| `@hidemikimura/jimble-ui-react/density.css`     | 余白の段階（[テーマとカスタマイズ](../theming/)）                  |
| `@hidemikimura/jimble-ui-react/themes/<名前>.css` | 既製のテーマ（`ocean`・`forest`・`plum`・`sand`・`high-contrast`）                     |
| `@hidemikimura/jimble-ui-react/tokens.css`      | すべてのトークンの既定値の一覧（参考用。テーマと一緒に読み込まない）                    |

```tsx
import { Icon } from '@hidemikimura/jimble-ui-react'
import { check } from '@hidemikimura/jimble-ui-react/icons'
import { CodeEditor } from '@hidemikimura/jimble-ui-react/code-editor'

<Icon icon={check} label="完了" />
```

## 共通の書き方

- **値は制御と非制御の両方。** `value` + `onValueChange`（制御）か `defaultValue`（非制御）を使います。チェックボックス・スイッチは `checked` / `defaultChecked` + `onChange(checked, event)` です。制御にしたら、コールバックで state を更新しないと値は変わりません。
- **開閉も同じ形。** `open` / `defaultOpen` + `onOpenChange` です。
- **コールバックの第 1 引数は値そのもの**です（イベントではありません）。ネイティブのイベントが要るときは、第 2 引数か、ネイティブと同じ名前の `onChange` などを使います。部品ごとの引数は、各ページの API の表を見てください。
- **差し込み口** は `children` と、`ReactNode` の props（`prefix`・`suffix`・`footer`・`actions`・`icon` など）です。
- 共通の props: `variant`（見た目）、`size`（`sm` / `md` / `lg`、既定 `md`）、`disabled`、`loading`。
- 表にない props（`id`・`aria-*`・`onClick` など）は、ネイティブの要素に渡ります。どの要素に渡るかは、各ページの API の表の下に書いてあります。
- `ref` は普通の prop です（React 19。`forwardRef` は使いません）。多くは、ネイティブの要素（`<button>`、`<input>` など）を指します。
- フォーム部品はネイティブの要素で作られていて、`name` を付ければ普通のフォーム送信に乗ります（[フォームとの連携](../forms/)）。
- 部品の root には `data-jimble="<名前>"`、内部の要素には `data-part="<名前>"`、状態は root の `data-*` 属性（`data-open`、`data-invalid`、`data-loading` など）が付きます。見た目の調整は [テーマとカスタマイズ](../theming/) の方法で行います。内部のクラス名（`jb:` で始まるもの）は公開 API ではありません。

## 開発時の警告

使い方の誤り（`iconOnly` のボタンに `aria-label` が無い、`<Toaster />` が無いのに `toast()` を呼んだ、など）は、開発中に `[jimble-ui]` で始まる警告としてコンソールに出ます。`process.env.NODE_ENV` が `production` のビルド（Vite などの本番ビルド）では出ません。

## 対応ブラウザ

Chrome / Edge / Firefox / Safari の最新 2 バージョンです。Popover API、`<dialog>`、CSS Anchor Positioning を使うため、これより古いブラウザでは動きません（[オーバーレイの仕組み](../overlays/)）。
