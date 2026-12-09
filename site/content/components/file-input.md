---
title: FileInput
group: 入力
description: ファイルの添付（ドロップエリア・一覧・アップロード）
---

`FileInput` は、ファイルを添付する入力です。ドロップエリアにファイルをドラッグ＆ドロップするか、「ファイルを選択」ボタンで選びます。選んだファイルは一覧に出て、個別に削除できます。`name` を付けると、本物の `<input type="file">` で普通のフォーム送信に乗り、ファイルはそのままフォームに送られます。

受け付けたファイルは、非制御（既定）でも、制御（`files` + `onFilesChange`）でも扱えます。`onFilesChange` は追加・削除・フォームの reset のたびに、受け付けた `File` の配列を受け取ります。

## 使い方

::example file-input/basic

::example file-input/upload

## 制限（`accept`・`maxSize`・`maxFiles`）

- `accept` は `<input accept>` と同じ書き方です（`.pdf,image/*`）。`maxSize` は 1 ファイルの最大サイズ（バイト）、`maxFiles` は最大の数（`multiple` のとき）です。
- 合わないファイルは追加されず、**理由つきで一覧に出ます**（「対応していないファイル形式です」「サイズが 5 MB を超えています」「上限（3 ファイル）を超えています」）。`onReject` が `{ file, reason }`（`reason` は `type`・`size`・`count`・`folder`）を受け取ります。次にファイルを追加すると、拒否の表示は消えます。
- 制限の説明（対応形式・サイズ・数）は、ドロップエリアに表示され、ボタンの説明として読み上げられます。
- `multiple` を付けなければ 1 つだけで、新しく選ぶと置き換わります。

## フォルダーのドロップ

- `multiple` なら、**フォルダーをドロップすると、中のファイル（サブフォルダーも）を追加します。** 一覧には `docs/2026/a.pdf` のように、フォルダー名から始まる相対パスで出ます。
- フォームに送るファイル名も、この相対パスになります（ネイティブの `<input type="file" webkitdirectory>` と同じ）。サーバーでファイル名をそのまま保存に使うときは、`/` や `..` を取り除いてください。
- `upload` の関数には、2 つ目の引数の `path` で相対パスが渡ります（フォルダーから追加したときだけ）。
- 隠しファイル・隠しフォルダー（`.DS_Store`・`.git` など、`.` で始まるもの）は追加しません。`accept`・`maxSize`・`maxFiles` は、中のファイル 1 つずつにかかります。
- `multiple` でなければ、フォルダーは追加せず、「フォルダーは追加できません」と出ます（`onReject` の `reason` は `folder`）。選んであるファイルはそのまま残ります。フォルダーを読めなかったときも、同じく `folder` で拒否されます。
- 「ファイルを選択」ボタンでは、フォルダーは選べません（ファイルを選びます）。

## サーバーへのアップロード（`upload`）

`upload` に関数を渡すと、追加されたファイルを自動でサーバーへ送ります。

```tsx
import { FileInput, type FileUploader } from '@hidemikimura/jimble-ui-react'

const upload: FileUploader = async (file, { onProgress, signal }) => {
  const body = new FormData()
  body.append('file', file)
  const res = await fetch('/api/upload', { method: 'POST', body, signal })
  if (!res.ok) throw new Error('failed')
  return (await res.json()).id // フォームに送られる値
}

<FileInput name="files" multiple upload={upload} />
```

- 進捗は `onProgress(0〜1)` で伝えます（`fetch` は進捗を取れないので、必要なら `XMLHttpRequest` を使います）。`signal` は、アップロード中に削除（中止）したときに abort されます。
- 関数が返した値（ID など。文字列か `{ value }`）が、フォームに送られます。**ファイルそのものは送られません。** 何も返さなければ、ファイル名が送られます。
- 失敗すると（例外を投げると）一覧に「アップロードに失敗しました」と出て、**再試行ボタン**が出ます。
- **アップロード中・失敗のファイルがあると、フォームの検証が通りません**（送信をブロックします）。
- 進み具合は `onUploadStart(file)`・`onUploadComplete(file, value)`・`onUploadError(file, error)` で受け取れます。

## 注意

- ラベル・ヒントは [Field](../field/) で付けます。`required` にすると、1 つも選ばれていないときに検証エラーになります。
- ドロップができない利用者のために、ボタンからも選べます。**キーボードの操作先はボタンです**（Enter / Space）。追加・削除・エラーは読み上げにも伝わります（`role="status"`）。
- `preview` を付けると、画像のサムネイルが出ます（`blob:` の画像を許可する CSP が必要です）。
- ファイルの中身（種類）の検証はブラウザ側の `accept` と `File.type` だけです。**サーバー側でも必ず検証してください。**
- ファイルはフォームの状態復元（戻るボタンなど）で復元されません。
- ボタンでのフォルダーの選択、ドラッグでの並べ替え、ファイルの編集（画像のトリミングなど）、チャンク分割アップロードは未対応です。
- プログラムからは `actionsRef` で `addFiles(files)`、`removeFile(file)`、`clear()`、`files`（追加済みの `File`）を使えます。
- `className`・`style`・ほかの props（`ref` を含む）は root の要素に渡ります。

## カスタマイズ

内部の要素には `classNames` でクラスを足せます（`base`・`dropzone`・`browse`・`hint`・`list` と一覧の行の要素。元の `::part()` の代わり）。状態は root の `data-has-files`・`data-dragging`・`data-invalid`・`data-disabled` で選べます。CSS 変数は `--jimble-file-input-radius`・`--jimble-file-input-button-hover-bg` / `-fg`・`--jimble-input-width` です。

## Do / Don't

::dos file-input

## API

::api FileInput
