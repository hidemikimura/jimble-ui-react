---
title: Button
group: 入力
description: 操作の実行・ページ遷移に使うボタン
---

`Button` は操作の実行やページ遷移に使います。`href` を指定するとリンク（`<a>`）として描画されます。

## 使い方

::example button/variants

::example button/sizes

::example button/icons

::example button/states

::example button/link

::example button/form

## 注意

- `type` の既定は **`button`** です（ネイティブの `<button>` は `submit`）。フォームの誤送信を避けるためです。送信ボタンには `type="submit"` を書きます。
- `loading` 中はクリックを無効にしますが、フォーカスは維持します（スクリーンリーダーには `aria-busy` と「読み込み中」が伝わります）。
- `iconOnly` のときは `aria-label` が必須です。開発中は、付け忘れるとコンソールに警告が出ます。
- ルーター（react-router など）でページを移るときは、`onClick` で `navigate()` を呼ぶか、ルーターのリンクの部品を使います。

## キーボード操作

| キー          | 動作                                                              |
| ------------- | ----------------------------------------------------------------- |
| Enter / Space | 実行（リンクとして描画されている場合は Enter のみ）               |
| Tab           | フォーカスの移動（`disabled` は飛ばされ、`loading` は止まります） |

## カスタマイズ

::example button/customize

root（`[data-jimble='button']`）には、見た目の種類 `data-variant`（`primary` など）と、状態 `data-loading`・`data-disabled`・`data-icon-only` が付きます。テーマの CSS で、種類ごとに変数を変えられます。

```css
[data-jimble='button'][data-variant='primary'] {
  --jimble-button-shadow: inset 0 1px 0 0 rgb(255 255 255 / 0.2);
}
```

## Do / Don't

::dos button

## API

::api Button
