---
title: Tag
group: 表示
description: もの・条件に付ける、外せる名札。並べる群も
---

`Tag` は、絞り込みの条件・付けたラベル・選んだ宛先など、利用者が付けたり外したりするものを、小さな名札で示します。`TagGroup` は、タグを折り返して並べます。状態（公開中・期限切れ）を示すなら [Badge](../badge/) を使います。

- `removable` を付けると、×のボタンが出ます。名前は「ラベル を外す」です。×にフォーカスがある間は、Delete・Backspace でも外せます。
- 外すと `onRemove(value)`（`value` が無ければラベルの文字）が呼ばれます。タグは自分では消えません。親が一覧（state）から外すと消えます。サーバーが断ったときは、一覧に残せば残ります。
- 外したあとのフォーカスは、次のタグの×、無ければ前のタグの×、どちらも無ければ群（`TagGroup`）に移ります。
- まとめて受けるときは、一覧を `map` で描き、それぞれの `onRemove` で同じ関数を呼びます（下の例）。

## 使い方

::example tag/basic

::example tag/filters

## Do / Don't

::dos tag

## API

::api Tag,TagGroup
