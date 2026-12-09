---
title: Table
group: 表示
description: データテーブル
---

`Table` は、データテーブルです。`columns`（列の定義）と `rows`（行のデータの配列）を渡すと、ネイティブの `<table>` を描きます。行のデータは**アプリが持ちます**。並べ替え・絞り込み・削除はアプリが行い、その結果の配列を `rows` に渡します。

```tsx
import { Table, type TableColumn } from '@hidemikimura/jimble-ui-react'

const columns: TableColumn<Order>[] = [
  { key: 'id', label: '注文番号', header: true, sortable: true },
  { key: 'name', label: '顧客' },
  { key: 'amount', label: '金額', align: 'end', render: (row) => `¥${row.amount}` },
]

<Table label="注文一覧" columns={columns} rows={orders} />
```

## 使い方

::example table/basic

## 列の定義と制約

- 列の定義: `key`（行のデータのキー。並べ替えの `key` にもなる）・`label`（見出し。`ReactNode`）・`width`（列の幅。`8rem`・`20%` など）・`align`（`start`・`center`・`end`。`end` は右寄せ・等幅数字）・`header`（行見出し `<th scope="row">` の列）・`sortable`・`render`（セルの中身。`(row, index) => ReactNode`。省略すると `row[key]` を文字にする）。
- 行のキーは `rowKey`（プロパティ名か関数。既定は `id`、無ければ行の番号）です。選択のキーにもなるので、行ごとに一意にします。
- 列の幅は、`width` が無ければ内容から決まります。
- 表の名前は `label` で付けます（見た目には出さない `<caption>`）。
- **セルの結合（`colspan` / `rowspan`）と、2 段の見出しは使えません**（下の「セルの結合」）。
- 並べ替え・絞り込みは、アプリが行います。部品は状態の表示と、コールバックでの通知だけを担当します。

## 固定ヘッダーとスクロール

`stickyHeader` を付け、`--jimble-table-max-height` で高さを制限すると、縦にスクロールしても見出しが上に残ります。表が横にはみ出す場合は横にスクロールし、**はみ出しているときだけ**、キーボードで操作できます（`tabindex="0"`。表の名前で読まれます）。`striped` で 1 行おきに背景を付けます。

::example table/sticky

## 並べ替え

列の定義に `sortable` を付けると、見出しがボタンになります。押すと `onSortChange` が次の状態（`{ key, direction }`）を受け取り、見出しの `aria-sort` が変わって、他の見出しは解除されます。実際に行を並べ替えるのはアプリの仕事です（上の基本の例を参照）。並べ替えの状態は、制御（`sort` + `onSortChange`）でも非制御（`defaultSort`）でも扱えます。制御のときに `sort` を変えなければ、見出しの状態は変わりません。

## セルの結合

`Table` は `colspan` に対応していません（元の Web Components 版の `colspan` は移植していません）。2 段の見出しは、`label` に `ReactNode` を渡して 1 つの見出しの中で 2 段に書き、結合したかったセルは、それぞれの列に内容を出します。合計の行は、合計を計算した行を `rows` の最後に足します。

::example table/colspan

- 見出しの無い列を作らないでください（空の見出しは、スクリーンリーダーで分かりにくくなります）。

## 行の選択

`selectable` を付けると、行頭にチェックボックスの列が出ます。

::example table/selectable

- 見出しのチェックボックスは「すべての行を選択」です。一部だけ選んでいるときは、中間の状態になります。
- **Shift を押しながらクリック**すると、前にクリックした行からの範囲を、同じ状態にします。
- 選択は、制御（`selectedKeys` + `onSelectionChange`）でも非制御（`defaultSelectedKeys`）でも扱えます。利用者が選択を変えると、`onSelectionChange` が選ばれている行のキーと、行のデータを受け取ります。選んだ行は `data-selected` が付き、背景が変わります。
- 各行のチェックボックスの名前は「(行見出しの列の値) を選択」です。`header` の列を 1 つ置くと、何の行かが伝わります（`rowLabel` で変えられます）。
- 表の行には `aria-selected` を使わず、選択の状態はチェックボックスで伝わります。
- 選んだ行を削除するときは、アプリが `rows` から取り除き、選択も空にします。

## 大量の行（仮想スクロール）

行が多い（数千〜数万行）ときは、`virtual` を付けます。**見えている行と、その前後だけ**を描くので、数万行でも軽く動きます。

::example table/virtual

- **行の高さは固定**です（`rowHeight`、既定 40px）。長い文字は 1 行に収めて省略します。**列の幅も固定**です（行が入れ替わっても、列の幅が動かないように。`width` が無い列は均等）。
- 表の高さは `--jimble-table-max-height`（既定 24rem）で、見出しは固定されます。
- 並べ替えは、`onSortChange` の `key`（列の `key`）と `direction` を受けて、アプリが並べ替えた配列を `rows` に渡します。
- `selectable` の選択は、行のキー（`rowKey`）で覚えます。スクロールで行が描き直されても残り、「すべて選択」・Shift の範囲選択は、描いていない行も含めたデータの並びで選びます。
- 行の総数と、各行の位置は、`aria-rowcount` / `aria-rowindex` でスクリーンリーダーに伝わります。
- **ページ内検索（Ctrl+F）は、描いている行だけ**にかかります。検索が必要なら、表の上に絞り込みの入力欄を置いてください。行が数百行までなら、`virtual` を付けない方が向いています。
- 行の中のボタンなどにフォーカスしたまま、マウスでスクロールして行が描かれなくなると、フォーカスは外れます。

## 状態

::example table/states

::example table/empty

- `loading` で、表を薄くして、`aria-busy` と「読み込み中」の読み上げを付けます。
- 行が 0 件のときは「データがありません」と出ます。`empty` で表示を差し替え（[EmptyState](../empty-state/) など）、`noEmpty` で出さないようにできます。

## カスタマイズ

内部の要素には `classNames` でクラスを足せます（`scroller`・`table`・`header`・`headerCell`・`sortButton`・`body`・`row`・`cell`・`select`・`empty`・`loading`。元の `::part()` の代わり）。状態は root の `data-loading`・`data-empty`・`data-virtual`、行の `data-selected` で選べます。CSS 変数は `--jimble-table-max-height`・`--jimble-table-cell-padding-x` / `-y`・`--jimble-table-row-hover-bg`・`--jimble-table-header-bg`・`--jimble-table-header-text` です。

## Do / Don't

::dos table

## API

::api Table
