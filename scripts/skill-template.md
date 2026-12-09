---
name: jimble-ui-react
description: jimble-ui-react（`@hidemikimura/jimble-ui-react` の React 部品。`<Button>`・`<Field>`・`<Table>`・`<Dialog>`・`<AppShell>` など）で管理画面の画面を書く・直すときに使う。部品の選び方、props・コールバックの書き方、フォームのラベル付けと検証・送信、表・ダイアログ・メニュー・通知・AppShell の組み立て、見た目のカスタマイズ（CSS 変数 → classNames → data 属性）、アクセシビリティ上の注意を含む。
---

# jimble-ui-react の使い方

`@hidemikimura/jimble-ui-react` は、管理画面向けの React 19 の部品です（Web Components 版 jimble-ui の React 版）。ビルド済みの CSS を同梱していて、利用者に Tailwind は不要です。UI の文言は日本語が既定です。

- ドキュメントとすべての例: <{{site}}/>（部品のページは `{{site}}/components/<ページ>/`。下の早見に、部品ごとのページ名を書いた）
- **全部品の props の一覧（型と説明）: `references/api.md`**。下の「コンポーネント早見」はその要約。**ここに無い prop を推測で書かない。** TypeScript の型（`node_modules/@hidemikimura/jimble-ui-react/dist/types/`）でも確かめられる。
- **余白は `Stack`（縦・横）と `Grid`（格子）でそろえる**: `gap` は 4px の何倍か（2 = ボタンの並び、4 = フォームの項目・カードの間、6 = まとまりの間）。`style={{ display: 'flex', gap: 12 }}` のような値を場所ごとに書かない。`<Grid minColumnWidth="12rem">` で、幅に合わせて列の数が変わる。

## 読み込み

```tsx
// アプリの入口で 1 回だけ（部品の CSS。ページ全体のリセットはしない）
import '@hidemikimura/jimble-ui-react/styles.css'
import { Button, Field, Input, Toaster, toast } from '@hidemikimura/jimble-ui-react'
import { check, trash } from '@hidemikimura/jimble-ui-react/icons' // アイコンは使う分だけ
import { CodeEditor } from '@hidemikimura/jimble-ui-react/code-editor' // CodeMirror を使うので別の入口
```

`toast()` を使うなら、アプリに `<Toaster />` を 1 つだけ置く（置かないと通知が出ない）。

## 共通の規約

- **値は制御と非制御の両方**: `value` + `onValueChange`（制御）か `defaultValue`（非制御）。チェック系（`Checkbox`・`Switch`）は `checked` / `defaultChecked` + `onChange(checked, event)`。開閉は `open` / `defaultOpen` + `onOpenChange`。コールバックの第 1 引数は**値そのもの**（イベントではない）。制御にしたら、コールバックで state を更新しないと値は変わらない。
- **名前付きの差し込み口**は `ReactNode` の prop（`prefix`・`suffix`・`footer`・`actions`・`icon`・`trigger` など）。既定の中身は `children`。
- `ref` は普通の prop（React 19）。多くはネイティブの要素（`<button>`・`<input>` など）を指す。
- `size` は `sm` / `md` / `lg`（既定 `md`）。`variant` は部品ごとに決まった値（早見を見る）。
- 表にない props（`id`・`aria-*`・`onClick` など）は、ネイティブの要素に渡る。
- 部品の root には `data-jimble="<名前>"`、内部の要素には `data-part="<名前>"`、状態は root の `data-*` 属性（`data-open`・`data-invalid`・`data-loading` など）。

## コンポーネント早見

{{components}}

## 必ず守ること（間違えやすい点）

### 1. 入力部品には名前（ラベル）を付ける

`Input`・`Textarea`・`Select`・`Combobox`・`DateInput` などの入力部品と、アイコンだけのボタンには、次のいずれかで**名前が必要**。

- `Field` で包み、`label` を付ける（推奨。`hint`・`error`・`required`・`validate` も付けられる）
- `aria-label`
- `Checkbox` / `Switch` / `Radio` は `children` の文字がラベル

{{example:field/basic}}

### 2. フォームの値と検証

- 入力部品はネイティブの要素を使っていて、`name` を付けたものだけが普通のフォーム送信（`FormData`）に乗る。`disabled` は送信されない。
- 検証はネイティブの制約（`required`・`type`・`minLength`・`pattern` など）と、`Field` の `validate`（値を受け取り、エラーの文言を返す同期の関数。問題が無ければ `null` など）。エラーの表示は「触れた（blur した）後」か「送信を試みた後」だけ。
- サーバー側のエラーは `Field` の `error` に渡す。
- 詳しい書き方は `references/forms.md` を読む。

### 3. 部品ごとの使い方

**使う部品の参照ファイルを、書き始める前に読む**（`SKILL.md` と同じフォルダの `references/`）。

- **ダイアログ・ドロワー・ポップオーバー・コマンドパレット・ツールチップ・メニュー・通知** → `references/overlays.md`
- **セレクト・コンボボックス・左右分割の選択・木・日付・色・ファイル・コードエディタ** → `references/inputs.md`
- **表・アイコン・スピナー・かんばん** → `references/display.md`（**アイコンは `/icons` から import できる名前だけ**。推測しない）
- **フォームの検証・送信・リセット** → `references/forms.md`
- **AppShell（サイドバー・ヘッダー）・ルーターとの組み合わせ・テーマの CSS 変数** → `references/layout-theme.md`
- **部品ごとの Do / Don't** → `references/dos.md`。部品の選び方に迷ったら読む。
- **すべての props** → `references/api.md`

### 4. ナビゲーションとルーター

jimble-ui-react にルーターは無い。react-router などのリンクを、`NavItem` の `render`、`Breadcrumb` の `renderLink` で差し込む。現在のページには `current` を付ける（判定はアプリの仕事）。`Tabs` の `Tab` と `TabPanel` は `value` で対応させる。

### 5. 見た目のカスタマイズ（この順で）

1. **余白の段階**: `density.css` を読み込み、`<html data-jimble-density="compact|default|comfortable|spacious">`。
2. **既製のテーマ**: `@hidemikimura/jimble-ui-react/themes/<ocean|forest|plum|sand|high-contrast>.css` を読み込む。
3. **CSS 変数**: `:root { --jimble-color-primary-600: #0f766e; }`（全部品に届く）。部品固有の変数（`--jimble-button-radius` など）は `style` か CSS で、その部品か祖先に書く。
4. **`classNames`**: 内部の要素にクラスを足す（`classNames={{ label: 'my-label' }}`）。CSS で `[data-jimble='button'] [data-part='label']` を狙ってもよい。
5. **状態**: root の `data-*` 属性（`[data-jimble='input'][data-invalid]`）。

部品の内部のクラス名（`jb:` で始まる）は非公開で、狙ってはいけない。**色を変えたら、コントラストを確かめる**（主ボタンの背景は白い文字が乗るので 4.5:1 以上、入力欄の枠は 3:1 以上）。

**ダークモード**は CSS の `color-scheme` に従う（`:root { color-scheme: light dark }` で OS に従う、`dark` で常にダーク）。何も書かなければライト。部品はページの `body` を塗らないので、ページの背景・文字の色は自分で指定する。モードで色を変えるなら `light-dark(明, 暗)` で書く。

### 6. 言語

日本語が既定。`import { setLocale } from '@hidemikimura/jimble-ui-react'` と `import en from '@hidemikimura/jimble-ui-react/locales/en'` で `setLocale(en)`。一部だけ変えるには `setMessages({ 'alert.dismiss': '…' })`。

## やってはいけないこと

- ラベルのない入力欄・アイコンだけのボタンを作る。
- ネイティブの `<table>` / `<select>` / `<dialog>` を、部品の代わりに同じ画面へ混ぜて、見た目を CSS で似せる。
- 内部のクラス名（`jb:` で始まる）や、内部の DOM の構造に依存した CSS を書く（`data-part` を使う）。
- 存在しない prop を書く（`references/api.md` にあるものだけを使う）。
- 制御の `value` を渡したのに、`onValueChange` で state を更新しない（入力しても変わらない）。
- `toast()` を使うのに `<Toaster />` を置かない。通知だけに重要な情報を載せる（自動で消える）。

## 対応ブラウザと既知の制約

Chrome / Edge / Firefox / Safari の最新 2 バージョン。Popover API、`<dialog>`、CSS Anchor Positioning を使う。SSR では、ブラウザで動く部分（オーバーレイ・計測）はクライアントで描く。既知の制約: <{{site}}/guide/limitations/>

## 動作の確かめ方

- ブラウザで開き、キーボードだけで操作してみる（Tab、矢印、Enter、Space、Esc）。
- 入力欄とアイコンボタンに名前があるかを、Testing Library の `getByRole('textbox', { name: '…' })` か axe で確かめる。
- 色を変えたら、コントラスト比を確かめる。
