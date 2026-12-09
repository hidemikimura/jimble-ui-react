## Do

- 行と列に意味のあるデータ（注文の一覧など）に使い、表に `label` を付ける。
- 数値の列は `align: 'end'`。並べ替えは列に `sortable` を付け、`onSortChange` を受けて、アプリが `rows` を並べ替える。
- 行を選ばせるときは `selectable`（行に一意の `id` か `rowKey`）。数千行を超えるときは `virtual`。

## Don't

- `<table>` を書いて、見た目を Table に似せる。
- チェックボックスの列を自分で作る（`selectable` を使う）。
- `colspan` で結合した表を作ろうとする（対応していない。見出しを 2 段に書くか、列を分ける）。
