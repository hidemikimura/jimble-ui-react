---
title: Icon
group: 表示
description: アイコン（使うものだけ読み込む）
---

`Icon` は、`@hidemikimura/jimble-ui-react/icons` から読み込んだアイコンを表示します。色は周りの文字色に従い、大きさは `size` で指定します。

## 使い方

::example icon/basic

::example icon/usage

## 読み込み

アイコンは**使う分だけ読み込めます**（名前を付けて import したものだけが、バンドルに入ります）。

```tsx
import { Icon } from '@hidemikimura/jimble-ui-react'
import { check, trash } from '@hidemikimura/jimble-ui-react/icons'

<Icon icon={check} />
```

同梱アイコンの名前（型 `IconName` と一覧 `ICON_NAMES`。kebab-case）も `@hidemikimura/jimble-ui-react/icons` から取れます。独自のアイコンは、登録せずに `IconDef` の形のオブジェクトを `icon` に渡します。

```tsx
import { Icon, type IconDef } from '@hidemikimura/jimble-ui-react'

const myLogo: IconDef = {
  name: 'my-logo',
  viewBox: '0 0 20 20',
  fill: 'currentColor',
  body: '<circle cx="10" cy="10" r="8" />',
}

<Icon icon={myLogo} label="会社のロゴ" />
```

`body` はそのまま SVG として描かれます。コードに書いた静的な文字列だけを入れ、利用者の入力を入れないでください。

## 注意

- **意味を持つアイコンには `label` を付けます**（`role="img"` になり、その文字で読み上げられます）。`label` が無ければ装飾として読み上げから外れます（`aria-hidden`）。隣に同じ意味の文字があるとき（「追加」ボタンの `+` など）は付けません。
- **アイコンだけのボタンには、ボタン側に `aria-label` を付けます**（上の例の削除・設定）。アイコンの `label` ではありません。
- 色だけ、アイコンだけで意味を伝えないでください（状態を表すアイコンは、文字も添えます）。アイコンと背景のコントラストは 3:1 以上を確かめてください。
- 無い名前を import すると、型の検査とビルドでエラーになります。
- アイコンは 20px の塗りつぶし形式です（[Heroicons](https://github.com/tailwindlabs/heroicons) v2 の一部。MIT）。線画のアイコンや、独自の書体アイコンは対象外です。

## アイコンの一覧

名前は `@hidemikimura/jimble-ui-react/icons` から、そのまま import できます。

::icons

## Do / Don't

::dos icon

## API

::api Icon
