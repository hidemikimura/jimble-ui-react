---
title: Toast
group: オーバーレイ
description: 一時的な通知
---

通知は `toast()` 関数で出します。表示するには、アプリのどこかに `<Toaster />` を **1 つだけ**置きます（`document.body` へポータルで描画されます）。置き忘れると、開発中は `toast()` を呼んだときにコンソールに警告が出ます。このサイトでは、ページに 1 つ置いてあります。

```tsx
import { Toaster, toast } from '@hidemikimura/jimble-ui-react'

// アプリの root に 1 つだけ置く
export function App() {
  return (
    <>
      {/* アプリの画面 */}
      <Toaster />
    </>
  )
}

// どこからでも呼べる
toast('保存しました')
toast.success('保存しました')
toast({
  title: '削除しました',
  message: '注文 #1024',
  variant: 'success',
  action: { label: '元に戻す', onClick: undo },
})
```

`toast()` はフックではないので、イベントの処理や、データを取る関数の中など、部品の外からも呼べます。

## 使い方

::example toast/basic

::example toast/options

::example toast/in-dialog

## 表示時間と操作

- 既定では、info / success は 5 秒、warning は 8 秒で消えます。**danger は自動では消えません。**
- **操作（`action`）を付けた通知も自動では消えません**（押す前に消えないように）。`duration`（ミリ秒）で変えられ、`0` は消えません。
- マウスが乗っている間・フォーカスがある間は、時間が止まります。
- すべての通知に閉じるボタンが付きます（`dismissible: false` で外せます）。
- 戻り値の `dismiss()`、または `toast.dismiss(id)` / `toast.dismissAll()` で、コードから閉じられます。閉じられると `onDismiss` が呼ばれます。

## アクセシビリティ

- `Toaster` には、通知が来る前から `role="status"`（polite）と `role="alert"`（assertive）のライブリージョンがあります。info / success は polite、warning / danger は assertive で読み上げられます。種別名（「エラー」など）も読み上げられます。
- 通知は、開いているモーダルダイアログの**中**へ移動して表示されます。モーダルの外は inert になり、外にある通知は操作も読み上げもできなくなるためです。ダイアログを閉じると元の場所に戻ります。
- 自動で消える通知は、キーボードだけの人が読み終える前に消える可能性があります。重要な情報は通知だけに頼らず、画面内にも表示してください（`Alert`）。

## 置く位置

`Toaster` の `placement` で位置を指定できます（`top-start` / `top` / `top-end` / `bottom-start` / `bottom` / `bottom-end`。既定は `bottom-end`）。

```tsx
<Toaster placement="top-end" />
```

## Do / Don't

::dos toast

## API

### toast()

`toast(message)` または `toast(options)` で出します。`toast.info` / `toast.success` / `toast.warning` / `toast.danger(message, options?)` は、種別を決めた近道です（`options` は下の表から `message` と `variant` を除いたもの）。

| オプション    | 型                                             | 説明                                                                          |
| ------------- | ---------------------------------------------- | ----------------------------------------------------------------------------- |
| `message`     | `ReactNode`                                    | 表示する文言（文字列だけを渡すこともできる）。必須                            |
| `variant`     | `'info' \| 'success' \| 'warning' \| 'danger'` | 種別（既定 `info`）                                                           |
| `title`       | `ReactNode`                                    | 見出し                                                                        |
| `duration`    | `number`                                       | 自動で消えるまでの時間(ms)。`0` は消えない。省略時は種別ごと（上記）          |
| `dismissible` | `boolean`                                      | 閉じるボタン（既定 `true`）                                                   |
| `action`      | `{ label: string, onClick?: () => void }`      | 操作ボタン。押すと `onClick` を呼んで閉じる                                   |
| `onDismiss`   | `() => void`                                   | 閉じられたとき（自動・閉じるボタン・`dismiss()` のどれでも）                  |

戻り値は `{ id, dismiss() }` です。すべてを閉じるには `toast.dismissAll()`、id を指定して閉じるには `toast.dismiss(id)` を使います。

::api Toaster
