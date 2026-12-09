---
title: テーマとカスタマイズ
order: 2
description: 既製のテーマ、余白の段階、ダークモード、CSS 変数、classNames と data 属性によるカスタマイズ
---

カスタマイズの手段は次の順に用意されています。手前のものほど安定していて、変更の影響が小さくなります。まずは既製のテーマと余白の段階から選び、足りないところを CSS 変数で変えるのが手早い方法です。

1. 既製のテーマ・余白の段階・ダークモード
2. CSS 変数（`--jimble-*`）
3. `classNames`（内部の要素にクラスを足す）
4. `data-part` と `data-*` のセレクタ

CSS 変数は、元の Web Components 版の jimble-ui と同じ名前・同じ既定値です。

## 既製のテーマ

色（主色と灰色）と角丸をまとめて変える、既製のテーマがあります。CSS を 1 つ読み込むだけで、すべての部品の見た目が、ライトとダークの両方で変わります。

::example themes/preview

| 名前            | 見た目                                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `ocean`         | 青と、青みのある灰色。角丸を小さくした、落ち着いた見た目                                                                       |
| `forest`        | 深い緑と、暖かい灰色。目に優しい、自然な見た目                                                                                 |
| `plum`          | 紫と、紫みのある灰色。角丸を大きくした、柔らかい見た目                                                                         |
| `sand`          | 橙と、砂のような灰色。暖かみのある見た目                                                                                       |
| `high-contrast` | 文字と枠を濃くした高コントラスト。文字 7:1、枠・アイコン・フォーカスの輪 4.5:1 以上（WCAG AAA の 1.4.6）。フォーカスの輪は 3px |

```ts
// アプリの入口で、styles.css の後に
import '@hidemikimura/jimble-ui-react/styles.css'
import '@hidemikimura/jimble-ui-react/themes/ocean.css'
```

- **一部だけ変える**: テーマの上に、`:root` で CSS 変数を書きます。テーマの CSS は `:root` に詳細度 0（`:where(:root)`）で効くので、テーマより先に書いても、利用者の指定が勝ちます（`<html>` に `data-jimble-theme` を付けたときは、詳細度が同じになるので、テーマより後に書きます）。

  ```css
  :root {
    --jimble-radius-control: 9999px; /* ocean のまま、ボタンと入力欄だけ丸く */
  }
  ```

- **ページの一部だけ別のテーマにする**: テーマの CSS を読み込んだうえで、要素に `data-jimble-theme="名前"` を付けます。その中の部品（中から開くダイアログ・メニューも）が、そのテーマになります。上の例は、この方法で 5 つを並べています。ただし、`<Toaster />` の通知は `document.body`（モーダルが開いている間はそのモーダル）に描かれるので、置いた場所のテーマではなく、ページ全体のテーマになります。
- **JS で切り替える**: 使うテーマの CSS をすべて読み込み、`<html>` の `data-jimble-theme` を書き換えます。テーマの CSS は、読み込むだけで `:root` にも効くので、複数読み込んだときに `<html>` に何も付けないと、最後に読み込んだテーマになります。

  ```ts
  document.documentElement.dataset.jimbleTheme = 'forest'
  ```

- **`high-contrast` を、OS の設定に合わせて使う**: OS で「コントラストを上げる」を選んだ利用者にだけ当てるなら、CSS の `@import` にメディアクエリを付けます。Windows のハイコントラスト（強制色モード）は、OS が色を決める別の仕組みで、テーマが無くても部品は対応しています。

  ```css
  @import '@hidemikimura/jimble-ui-react/themes/high-contrast.css' (prefers-contrast: more);
  ```

- **`tokens.css` と一緒に読み込まない**でください。`tokens.css` は全トークンの既定値を `:root` に並べたもので、テーマより強く効きます。`styles.css` だけで既定値は入っているので、通常は読み込む必要はありません。
- テーマは、ページ自体の背景と文字の色は変えません（[ダークモード](#dark-mode) と同じです）。

### 自分のテーマを作る

色を画面で確かめながらテーマを作るには、リポジトリの [theme-lab](https://github.com/hidemikimura/jimble-ui-react/tree/master/theme-lab) を使います。jimble-ui-react で作った管理画面の見本に、CSS 変数を当てながら調整でき、文字と背景のコントラストが基準（文字 4.5:1、枠・アイコン 3:1）を満たすかを、ライトとダークの両方で計算します。既製のテーマや余白の段階を出発点にでき、できた `theme.css` の `:root { … }` を、アプリの CSS にそのまま貼れば同じテーマになります。

```bash
git clone https://github.com/hidemikimura/jimble-ui-react.git
cd jimble-ui-react
npm install
npm run lab   # http://localhost:5199
```

## 余白の段階（密度）

ボタン・入力欄の高さと、すべての余白を、4 つの段階から選べます。既定（`default`）は、管理画面向けに詰めた表示です。`density.css` を読み込み、`<html>` か、変えたい範囲の要素に `data-jimble-density` を付けます。

```ts
import '@hidemikimura/jimble-ui-react/density.css'
```

```html
<html data-jimble-density="comfortable">
```

- `compact`: 余白の単位 3px、ボタン・入力欄の高さ 28 / 32 / 36px（sm / md / lg）。1 画面に多く並べる一覧・表に。
- `default`: 4px、32 / 36 / 40px。既定（付けないときと同じ）。
- `comfortable`: 5px、36 / 40 / 44px。入力の多いフォーム・ときどき使う画面に。
- `spacious`: 6px、40 / 44 / 48px。タッチ操作・大きな画面・読みやすさを優先する画面に。

::example density/levels

- **ページの一部だけ変える**: 要素に付けると、その中だけが変わります。入れ子にした段階が優先するので、ゆとりのあるページの中に、詰めた表を置けます。上の例は、この方法で 4 つを並べています（このサイトのヘッダーの「余白の段階」は、`<html>` の値を切り替えています）。
- **JS で切り替える**: `<html>` の `data-jimble-density` を書き換えます。利用者に選ばせるなら、[RadioGroup](../../components/radio-group/) か [Select](../../components/select/) が向いています。

  ```ts
  document.documentElement.dataset.jimbleDensity = 'compact'
  ```

- 変わるのは、余白の基準（`--jimble-spacing`）と、ボタン・入力欄の高さ（`--jimble-control-height-sm` / `-md` / `-lg`）です。文字の大きさは変わりません（`--jimble-font-size-scale` で変えます）。
- 段階は詳細度 0 の `:where()` で書かれているので、同じ要素（`<html>` なら `:root`）に書いた CSS 変数が優先します。段階を出発点に、一部だけ変えられます。

<h2 id="dark-mode">ダークモード</h2>

部品の色は、CSS の `color-scheme` に従って、ライトとダークが切り替わります（色のトークンは `light-dark()` で書かれています）。**何も書かなければ、ライトです。**

```css
/* OS の設定に従う */
:root {
  color-scheme: light dark;
}
/* 常にダーク */
:root {
  color-scheme: dark;
}
/* ページの一部だけダーク */
.preview {
  color-scheme: dark;
}
```

::example themes/color-scheme

ダイアログ・メニュー・ツールチップも、置いた場所の `color-scheme` に従います。スクロールバーなど、ブラウザが描く部分も同じ指定でそろいます。**ページ自体の背景と文字の色は、利用者が指定してください**（部品はページの `body` を塗りません）。

色の変数を 1 つの値で上書きすると、その色は両方のモードで同じになります。モードごとに変えるときは、`light-dark()` で書きます。

```css
:root {
  --jimble-color-primary-600: #0f766e; /* 両方のモードで同じ */
  --jimble-color-surface: light-dark(#ffffff, #0b1220); /* ライト, ダーク */
}
```

主ボタンなど、白い文字が乗る塗りつぶしの色（`primary-600` など）は、両方のモードで同じです。ダークで変わるのは、面・文字・枠と、選択中・状態の淡い色です。

### JS で切り替える

ページの `color-scheme` を書き換えると、部品の色がすぐに切り替わります（開いているダイアログやメニューも）。部品の側に、専用の関数や Provider はありません。

```tsx
import { useEffect, useState } from 'react'
import { Option, Select } from '@hidemikimura/jimble-ui-react'

const KEY = 'color-scheme'

export function SchemeSelect() {
  const [scheme, setScheme] = useState(() => localStorage.getItem(KEY) ?? 'light dark')
  useEffect(() => {
    document.documentElement.style.colorScheme = scheme
    localStorage.setItem(KEY, scheme)
  }, [scheme])
  return (
    <Select aria-label="表示モード" value={scheme} onValueChange={setScheme}>
      <Option value="light dark">OS に従う</Option>
      <Option value="light">ライト</Option>
      <Option value="dark">ダーク</Option>
    </Select>
  )
}
```

- 「OS に従う」のときに、いまダークで表示しているかは、`matchMedia('(prefers-color-scheme: dark)').matches` で分かります。
- 読み込み直後に、ライトで一瞬描かれてから切り替わるのを避けるには、保存した値を当てる処理を、`index.html` の `<head>` の中の普通の `<script>`（`type="module"` なし）にも書きます。React の描画より前に実行されます。

  ```html
  <script>
    document.documentElement.style.colorScheme = localStorage.getItem('color-scheme') || 'light dark'
  </script>
  ```

## CSS 変数

色・角丸・余白の基準は `--jimble-*` の変数です。ページのどこかで宣言すれば、継承によってすべての部品に届きます。

```css
:root {
  --jimble-color-primary-600: #0f766e;
  --jimble-color-primary-500: #0e8074;
}
```

主ボタンは背景に `primary-600`、hover に `primary-500` を使い、文字は白です。**色を変えるときは、白文字とのコントラストが 4.5:1 以上になる濃さにしてください**（上の例は満たしています）。

部品固有の変数（`--jimble-button-radius` など）は、各ページの「カスタマイズ」と、部品のソースの JSDoc（`@cssprop`）に載っています。一部の部品だけを変えるには、その部品か祖先に指定します。部品の root には `data-jimble="<名前>"` が付いているので、セレクタにも使えます。

```css
.round[data-jimble='button'] {
  --jimble-button-radius: 9999px;
}
```

```tsx
<Button className="round">保存</Button>
// または style で直接
<Button style={{ '--jimble-button-radius': '9999px' } as React.CSSProperties}>保存</Button>
```

### 全体の倍率

角丸と文字の大きさは、倍率 1 つでまとめて変えられます。余白の `--jimble-spacing`（既定 `0.25rem`）と合わせると、3 つの数で、全体の印象を大きく変えられます。

| CSS 変数                   | 既定      | 効くもの                                                                  |
| -------------------------- | --------- | ------------------------------------------------------------------------- |
| `--jimble-radius-scale`    | `1`       | 角丸の `sm`〜`xl`（ボタン・入力欄・カード・ダイアログなど）。`0` で角なし |
| `--jimble-font-size-scale` | `1`       | 文字の大きさの `xs`〜`xl` と、その行の高さ                                |
| `--jimble-spacing`         | `0.25rem` | すべての余白（密度）                                                      |

```css
:root {
  --jimble-radius-scale: 0.5; /* 角丸を半分に */
  --jimble-font-size-scale: 1.1; /* 文字を 1 割大きく */
}
```

- 段階ごとの変数（`--jimble-radius-lg`、`--jimble-radius-control` など）を指定すると、そちらが倍率より優先します。
- 文字を大きくしても、ボタン・入力欄の高さは変わりません。高さは `--jimble-control-height-*` で変えます。

### 面の高さ

画面の面は、低い順に 4 つの高さに分けています。高い面ほど、影が大きくなります。ダークモードでは影が見えにくいので、高い面ほど少し明るい色にして区別します。

| 高さ                     | 使う場所                                                                           | 背景                             | 影                         |
| ------------------------ | ---------------------------------------------------------------------------------- | -------------------------------- | -------------------------- |
| 沈んだ面（sunken）       | カンバンの列など、ほかの面を載せる下地                                             | `--jimble-color-surface-sunken`  | なし                       |
| 既定（surface）          | ページの本文・カード・入力欄                                                       | `--jimble-color-surface`         | なし（カードは枠と細い影） |
| 持ち上がった面（raised） | 動かせるカード（カンバンのカード）                                                 | `--jimble-color-surface-raised`  | `--jimble-shadow-raised`   |
| 重なる面（overlay）      | ダイアログ・ドロワー・メニュー・セレクト・ポップオーバー・通知・ドラッグ中のカード | `--jimble-color-surface-overlay` | `--jimble-shadow-overlay`  |

背景と影は組みで変えます。片方だけ別の高さのものにすると、ダークモードで面の区別がつかなくなります。

### 無効と読み込み中の薄さ

無効にした部品は `--jimble-opacity-disabled`（既定 `0.5`）、読み込み中の表の中身は `--jimble-opacity-loading`（既定 `0.6`）の不透明度で、薄く表示します。

### よく変える項目

| 変えたいもの                                                     | CSS 変数                                                                                                          | 既定                            |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| カードの枠の色                                                   | `--jimble-color-ring-card`                                                                                        | `--jimble-color-ring`           |
| 区切り線の色（カードの見出しの下・表の行・メニューの区切りなど） | `--jimble-color-ring-divider`                                                                                     | `--jimble-color-ring`           |
| ボタン（secondary・ページ送り）の枠の色                          | `--jimble-color-ring-button`                                                                                      | `--jimble-color-ring`           |
| 文字の太さ                                                       | `--jimble-font-weight-medium` / `-semibold`                                                                       | 500 / 600                       |
| ページの見出しの太さ                                             | `--jimble-page-header-heading-weight`                                                                             | `--jimble-font-weight-semibold` |
| カード・入力欄・ボタンの影（`none` で影なし）                    | `--jimble-card-shadow` / `--jimble-input-shadow` / `--jimble-button-shadow`                                       | `--jimble-shadow-sm`            |
| バッジの角丸                                                     | `--jimble-badge-radius`                                                                                           | `--jimble-radius-md`            |
| ツールチップの背景・文字色                                       | `--jimble-tooltip-bg` / `--jimble-tooltip-text`                                                                   | 濃い灰色・白                    |
| スイッチのつまみの塗り・縁                                       | `--jimble-switch-thumb-bg` / `--jimble-switch-thumb-ring`                                                         | 面の色・薄い縁                  |
| 表の見出しの行の背景・文字色                                     | `--jimble-table-header-bg` / `--jimble-table-header-text`                                                         | ページの背景・補助の文字色      |
| 表の行にマウスを重ねたときの背景                                 | `--jimble-table-row-hover-bg`                                                                                     | `--jimble-color-surface-muted`  |
| ボタンの hover の色                                              | `--jimble-button-{primary,secondary,danger,ghost}-bg-hover` / `-fg-hover`（全種類共通は `--jimble-button-bg-hover` / `--jimble-button-fg-hover`） | 種類ごとに違う                  |
| ダイアログ・ドロワーの背後の暗幕の濃さ                           | `--jimble-backdrop-opacity`                                                                                       | `50%`                           |
| メニュー・セレクトなどの項目の hover の背景                      | `--jimble-color-item-hover`                                                                                       | `--jimble-color-surface-sunken` |
| 小さなアイコンボタン（閉じるボタンなど）の hover                 | `--jimble-icon-button-hover-bg` / `--jimble-icon-button-hover-fg`                                                 | 場所ごとに違う                  |
| パンくずの横の位置                                               | `--jimble-breadcrumb-justify`                                                                                     | `flex-start`                    |
| ヘッダー・サイドバーの色                                         | [AppShell](../../components/app-shell/) と [SidebarNav](../../components/sidebar-nav/) を参照                     |                                 |

ライブラリが読む `--jimble-*` 変数は、theme-lab の `theme.css` にすべて載っています。**色を変えるときは、文字 4.5:1、枠・アイコン 3:1 のコントラストを保ってください。**

## classNames

CSS 変数で足りない調整には、`classNames` で内部の要素にクラスを足します（元の `::part()` の代わり）。キーは部品ごとに決まっていて、各ページの API の表に載っています。アプリの Tailwind のクラスも、そのまま使えます。

```tsx
<Button classNames={{ label: 'uppercase tracking-wide' }}>保存</Button>
<Field label="氏名" classNames={{ label: 'font-bold' }}>
  <Input />
</Field>
```

## data 属性のセレクタ

内部の要素には `data-part="<名前>"`（`classNames` のキーと同じ）、状態は root の `data-*` 属性（元の `:state()` の代わり）が付いています。CSS だけで狙えます。

```css
[data-jimble='button'] [data-part='label'] {
  letter-spacing: 0.05em;
}
[data-jimble='button'][data-loading] {
  opacity: 0.8;
}
[data-jimble='input'][data-invalid] {
  --jimble-input-ring-invalid: #b91c1c;
}
```

部品の CSS は（強制色モードの一部の指定を除き）`@layer`（`theme`・`base`・`components`・`utilities`）の中に書かれているので、レイヤーの外に書いたアプリの CSS が、詳細度にかかわらず勝ちます。内部のクラス名（`jb:` で始まるもの）は公開 API ではないので、セレクタに使わないでください。
