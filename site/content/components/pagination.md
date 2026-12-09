---
title: Pagination
group: 表示
description: ページネーション
---

`Pagination` は、ページ移動の部品です。現在のページは `aria-current="page"` で伝わります。

## 使い方

ページ数は `totalPages`、または `total`（全件数）と `pageSize`（既定 20）から決まります。`total` を指定すると「243 件中 1〜20 件」の表示も出ます。

::example pagination/basic

## ボタンとリンク

既定は**ボタン**です。押すと `onPageChange(page, event)` が呼ばれます。非制御（`defaultPage`）なら、部品が自分でページを更新します。一覧を描き直すなど、ページをアプリで持つときは、`page` と `onPageChange` で制御します移動させたくないときは、`event.preventDefault()` します（制御なら、`page` を変えなくても動きません）。

::example pagination/controlled

サーバーがページを描画する場合は、**`hrefTemplate`**（`{page}` がページ番号に置き換わります）を指定すると、通常のリンクで描画されます。href を自分で組み立てるときは `getHref`（ページ番号 → href。`hrefTemplate` より優先）を使います。この場合も `onPageChange` は呼ばれますが、遷移は止めません（止めるなら `event.preventDefault()`）。react-router などで画面を移るときは、`event.preventDefault()` してから `navigate()` を呼び、`page` は URL から読んで渡します（制御。`preventDefault()` すると、非制御の部品はページを更新しません）。

::example pagination/links

## 注意

- 番号が多いときは、先頭・末尾・現在の前後だけを表示し、間を省略します（表示する項目数は一定）。`siblingCount` で前後の数を変えられます。
- 1 ページに複数のページネーションを置くときは、`label` で名前を変えてください（同じ名前の `nav` が並ぶと、支援技術で区別できません）。
- 最初/最後のページでは、「前へ」/「次へ」は無効になります。
- ボタンの名前は「N ページ目」「前のページ」「次のページ」で、辞書で切り替えられます。

## カスタマイズ

ボタンの影は `--jimble-pagination-shadow`（`none` で影なし）で変えます。内部の要素には、`classNames` でクラスを足せます（元の `::part()` の代わり。`summary`・`list`・`item`・`current`・`ellipsis`）。各項目には `data-current` / `data-disabled` が付くので、CSS から状態を選べます。

## Do / Don't

::dos pagination

## API

::api Pagination
