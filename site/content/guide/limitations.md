---
title: 既知の制約
order: 8
description: 元の Web Components 版との違い、未対応のこと、仕組み上の制約
---

## 元の jimble-ui との違い

jimble-ui-react は、[jimble-ui](https://github.com/hidemikimura/jimble-ui)（Web Components）の React 版です。見た目・CSS 変数・アクセシビリティ・日本語の既定・辞書のキーは同じで、API は React の慣習に合わせています。

| 元（Web Components）                       | React 版                                                                                         |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `<jimble-button>` などのカスタム要素       | `<Button>` などの React の部品。Web Components は含みません                                      |
| 属性・プロパティ（kebab-case）             | props（camelCase）。真偽属性は boolean の prop                                                   |
| `value` / `checked`                        | 制御（`value` + `onValueChange` / `onChange`）と非制御（`defaultValue`）の両方                   |
| `jimble-*` のイベント                      | `onChange` / `onOpenChange` / `onClose` などのコールバック。第 1 引数は値そのもの               |
| スロット                                   | `children` と、同じ名前の `ReactNode` の props（`prefix`、`suffix`、`footer` など）              |
| `::part(x)`                                | `classNames={{ x: '…' }}`、または CSS で `[data-part='x']`                                       |
| `:state(x)`                                | root の `data-x` 属性（`[data-loading]` など）                                                   |
| `jimble-button.round { … }`                | `className`、または `[data-jimble='button']` のセレクタ                                          |
| メソッド（`show()` など）                  | 原則は制御の props（`open` + `onOpenChange`）。命令的な操作が要る部品だけ `ref` / `actionsRef`   |
| `<jimble-router>`                          | **ありません。** react-router などのリンクを差し込みます（[ルーターと組み合わせる](../routing/)） |
| CDN の 1 行の読み込み・`JimbleUI` のグローバル | ありません。npm からバンドラーで読み込みます                                                  |
| CLI（`npx @hidemikimura/jimble-ui …`）・ページのテンプレート | ありません。AI 向けには skill があります（[AI から使う](../ai/)）            |
| `custom-elements.json`・VS Code の HTML 補完 | ありません。TypeScript の型で補完されます                                                     |
| 部品ごとの公開段階（試験的・安定・非推奨） | 示していません。0.x のあいだは、どの部品も変わることがあります                                    |

### 元の仕組み上の制約で、なくなったもの

Shadow DOM とフォーム関連カスタム要素を使わないので、元の次の制約はありません。

- **送信ボタン**: Button はネイティブの `<button>` なので、送信ボタン（submitter）になります。`name` / `value` も送信され、`formAction` なども使えます。
- **ARIA の参照**: ラベル・ヒント・エラーは、画面の要素がそのまま IDREF で結ばれます。`aria-labelledby` で部品の中の要素を参照することもできます。
- **表**: [Table](../../components/table/) はネイティブの `<table>` を描きます。列の定義（`columns`）と行のデータ（`rows`）から作ります。
- **Enter による送信**: 入力欄はネイティブの `<input>` なので、Enter での送信はブラウザの動作そのものです。

## 未対応のこと

| 部品                                         | 未対応                                                                                              |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [Select](../../components/select/)           | 絞り込み・複数選択・グループ（いずれも [Combobox](../../components/combobox/) を使う）              |
| [Input](../../components/input/)             | 日付・色などの `type`（`text`・`email`・`password`・`search`・`tel`・`url`・`number` だけ。日付は [DateInput](../../components/date-input/)、色は [ColorInput](../../components/color-input/) を使う） |
| [ColorInput](../../components/color-input/)  | oklch など他の色空間                                                                                |
| [Drawer](../../components/drawer/)           | 背面を操作できる非モーダルのパネル                                                                  |
| [DropdownMenu](../../components/dropdown-menu/) | チェック付きの項目・項目のグループ                                                              |
| [Table](../../components/table/)             | 縦のセルの結合（`rowspan`）。仮想スクロール（`virtual`）は、すべての行が同じ高さのときだけ            |
| [Pagination](../../components/pagination/)   | ページ番号を入力して移動                                                                            |
| 全体                                         | 右から左の言語（RTL）                                                                               |

## 仕組み上の制約

- **新しいブラウザの機能が必要。** Popover API、`<dialog>`、CSS Anchor Positioning を使います。メニュー・セレクト・コンボボックス・日付・色の一覧・ポップオーバー・ツールチップの位置は CSS Anchor Positioning で決まり、Chrome / Edge 125 以降、Firefox 147 以降、Safari 26 以降で動きます（[オーバーレイの仕組み](../overlays/)）。
- **React Server Components**: 部品の入口（`@hidemikimura/jimble-ui-react` と `/code-editor`）には `'use client'` が付いているので、Next.js の App Router のサーバーの部品からも、そのまま置けます。ただし、`onClick` などの関数の props はサーバーの部品からは渡せないので、操作を持つ画面は、自分のクライアントの部品（`'use client'`）の中で組み立ててください。`setLocale`・`toast()` などの関数も、クライアントで呼びます。アイコン（`/icons`）と辞書（`/locales/*`）はただのデータで、どちらでも使えます。
- **CSS は 1 つにまとまっています。** `styles.css` はすべての部品の CSS を含みます。部品ごとに CSS を分けて読み込むことはできません（JavaScript は、使わない部品がツリーシェイクされます）。
- **辞書の状態は、ページに 1 つ。** `setLocale` / `setMessages` は、ページ全体の部品に効きます。部品ごと・画面の一部だけ別の言語にはできません（[言語の切り替え](../i18n/)）。
- **Safari / Firefox（macOS）の既定では、Tab がボタンやリンクに止まらない。** これはブラウザとシステムの設定で、jimble-ui-react の挙動ではありません。フォームの入力欄には Tab で移動できます。

## 変更が入るとき

開発中（0.x）です。1.0 までは、マイナーバージョンで互換性が壊れることがあります。
