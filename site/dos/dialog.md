## Do

- 確認・短い入力など、ほかの操作を止めて答えてほしいときに使う。
- `title` を必ず付ける。
- 削除の確認など、答えが必須のものは `alert` にし、安全な側のボタンに `data-autofocus` を付ける。
- 閉じるボタンには `data-dialog-close` を付ける（閉じる処理を書かなくても、`onOpenChange` に `false` が届く）。

## Don't

- 長いフォームや、一覧を見ながらの編集に使う。それは `Drawer` か、別のページ。
- ダイアログの上に、さらにダイアログを重ねる。
- 閉じる前の確認を、`onCloseRequest` の `preventDefault()` 以外の方法で作る。
