---
title: Breadcrumb
group: 枠組み
description: パンくずリスト
---

`Breadcrumb` は、現在のページの階層を示します。`nav` ランドマークで、名前は「パンくずリスト」（辞書）です。`label` で変えられます。

## 使い方

::example breadcrumb/basic

::example breadcrumb/router

## 注意

- `href` のある項目はリンクになります。`href` の無い**最後の項目**が現在のページ（`aria-current="page"`）です。`current` でも指定できます（`href` があってもリンクにしません）。
- 区切りのアイコンは装飾で、支援技術には読み上げられません。
- ルーター（react-router など）と組み合わせるときは、`renderLink` でリンクの描き方を差し替えます。`Breadcrumb` に渡すと全項目に、`BreadcrumbItem` に渡すとその項目だけに効きます。受け取った属性（`href`・`className`・`children` など）を、そのまま広げてください。react-router なら `renderLink={(props) => <Link {...props} to={props.href} />}` です。

## カスタマイズ

横の位置は `--jimble-breadcrumb-justify`（`flex-start` / `center` / `flex-end`）で変えます。内部の要素には、`classNames` でクラスを足せます（元の `::part()` の代わり。`BreadcrumbItem` は `separator`・`link`・`current`）。

## Do / Don't

::dos breadcrumb

## API

::api Breadcrumb,BreadcrumbItem
