---
title: DescriptionList
group: 表示
description: 項目名と値の一覧
---

`DescriptionList` は、詳細画面などで使う「項目名と値」の一覧です。`DescriptionItem` を並べます。

## 使い方

::example description-list/basic

## 注意

- 項目名は `label`（文字のほか、要素も渡せます）で、値は `children` で書きます。
- 広い画面（40rem 以上）では項目名を左の列に、狭い画面では値の上に置きます。`layout="vertical"` で常に縦にできます。項目名の列の幅は `--jimble-description-label-width` で変えられます。
- ネイティブの `<dl>` / `<dt>` / `<dd>` で描きます。項目名は `<dt>`、値は `<dd>` です。

## Do / Don't

::dos description-list

## API

::api DescriptionList,DescriptionItem
