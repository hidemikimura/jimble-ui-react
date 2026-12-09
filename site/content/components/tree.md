---
title: Tree
group: 表示
description: 開閉できる階層の一覧（カテゴリ・部署・フォルダ）
---

`Tree` は、商品カテゴリ・部署・フォルダなど、データの階層を開閉しながら見て、選ぶ部品です（WAI-ARIA の Tree View）。項目は `TreeItem` で、子の項目はそのまま入れ子に書きます（`Tree` と `TreeItem` の直接の子だけが項目になります。Fragment・配列は可）。名前は `label` に書きます。

- `selection`: `none`（既定。開閉だけ）・`single`（1 つを選ぶ）・`multiple`（チェックボックスで付け外し）。
- 選択は、制御（`value` + `onValueChange`）でも非制御（`defaultValue`）でも扱えます。どちらも値の配列です（`single` でも配列）。
- `multiple` では、親を付けると子孫がすべて付き、子の一部だけが付いていると、親は「一部」の印になります。値は付いている項目すべて（親も含む）。`checkedValues="leaves"` で、子の無い項目だけにできます。
- 開閉は、制御（`expanded` + `onExpandedChange`）でも非制御（`defaultExpanded`、または `TreeItem` の `defaultExpanded`）でも扱えます。開いた・閉じたときは `onExpand` / `onCollapse` が値を受け取ります。
- `name` を付けると、フォームに値を同じ名前で 1 件ずつ送ります。名前は [Field](../field/) の `label` か `aria-label` で付けます。
- キー操作: ↓↑ で移動、→ で開く・最初の子へ、← で閉じる・親へ、Home / End、Enter / Space で選ぶ（`multiple` は付け外し）、文字で先頭一致の項目へ、`*` で同じ階層をすべて開く。
- ページの移動には使いません（[SidebarNav](../sidebar-nav/) の `NavGroup` を使います）。

## 使い方

::example tree/basic

::example tree/single

::example tree/multiple

::example tree/lazy

## 注意

- アイコンは `TreeItem` の `icon`、行の右の補足（件数のバッジなど）は `end` に渡します（元の `icon` / `end` スロットの代わり）。
- 子を後から読み込む項目には `lazy` を付けます。開くと `Tree` の `onExpand` が呼ばれ、子が足されるまで読み込み中（`aria-busy`）になります。子は、アプリの state に入れて `TreeItem` の子として描きます。子が無いと分かったら `lazy` を外します。
- 値（`value`）は木の中で重ならないようにします（開発中は、重なるとコンソールに警告が出ます）。`value` が無い項目は `label` が値になります。
- フォームの reset では `defaultValue` に戻ります。`required` は 1 つ以上です。

## カスタマイズ

字下げは `--jimble-tree-indent`（既定 1.25rem）で変えられます。内部の要素には `classNames` でクラスを足せます（`Tree` に渡すとすべての項目に、`TreeItem` に渡すとその項目に付きます。`row`・`toggle`・`checkbox`・`icon`・`label`・`end`・`group` など。元の `::part()` の代わり）。

## Do / Don't

::dos tree

## API

::api Tree,TreeItem
