---
title: Dialog
group: オーバーレイ
description: モーダルダイアログ
---

`Dialog` はモーダルダイアログです。ネイティブの `<dialog>` の `showModal()` を使うので、背面の操作不可（inert）・フォーカスの閉じ込め・最前面への表示はブラウザが行います。詳しい仕組みは [オーバーレイ](../../guide/overlays/) を参照してください。

**画面の端から出るパネル（サイドモーダル・ドロワー）は [Drawer](../drawer/) を使います。** 同じ props です。

## 使い方

`open` と `onOpenChange` で開閉します（制御）。最初から開いておくだけなら `defaultOpen`（非制御）でも書けます。閉じる操作をする要素に `data-dialog-close` を付けると、その要素のクリックで閉じます（`onOpenChange` に `false` が届きます）。見出しは `title`、操作のボタンは `footer` に渡します。

::example dialog/basic

::example dialog/alert

::example dialog/form

## 注意

- **名前が必要です。** `title`、`aria-label`、`aria-labelledby` のいずれかを付けてください（開発中は、付け忘れるとコンソールに警告が出ます）。`description` を渡すと、本文の先頭に出て `aria-describedby` で結び付きます。
- Esc・背景クリック・閉じるボタン・`data-dialog-close` で閉じるときは、まず `onCloseRequest`（`reason`: `escape` / `backdrop` / `action`）が呼ばれます。`preventDefault()` すると閉じません（未保存の変更がある場合など）。止めなければ `onOpenChange(false, reason)` が呼ばれ、閉じたあとに `onClose(reason, returnValue)` が呼ばれます。親が `open` を `false` にして閉じたときの `reason` は `api` です。
- **IME の変換中の Esc では閉じません。** 変換の取り消しであり、ダイアログを閉じる操作ではないためです。
- 閉じると、フォーカスは開く前にあった要素に戻ります。開いている間は、背面のスクロールが止まります。
- 開いたとき、`data-autofocus`（または `autofocus` 属性）の付いた要素にフォーカスします。React の `autoFocus` は属性を出さないので、`data-autofocus` を使ってください。
- 背景クリックで閉じるのは、押したときと離したときの**両方**が背景の上にある場合だけです（テキスト選択のドラッグで閉じてしまうのを防ぎます）。`staticBackdrop` で無効にできます。閉じるボタンは `hideCloseButton` で消せます。
- `alert` は確認など応答が必須のダイアログです。`role="alertdialog"` になり、背景クリックでは閉じません。破壊的な操作では、安全な側のボタンに `data-autofocus` を付けてください。
- ダイアログの中から `toast()` を出しても、読み上げ・操作ができます（`Toaster` の通知の領域が、開いているダイアログの中へ移動します）。

## キーボード操作

| キー              | 動作                                                         |
| ----------------- | ------------------------------------------------------------ |
| Tab / Shift + Tab | ダイアログの中を移動（背面には出ません）                     |
| Esc               | 閉じる（`onCloseRequest` → 閉じる）。IME の変換中は閉じない |

## Do / Don't

::dos dialog

## API

::api Dialog
