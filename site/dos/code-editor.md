## Do

- メールの文面・HTML・JSON のテンプレートなど、変数を含むコードの編集に使う。
- 全部入りに含まれないので、別の入口（`@hidemikimura/jimble-ui-react/code-editor`）から読み込む。
- 変数は `variables` で渡し、ボタンやメニューから入れるときは `ref` の `insertVariable()` を呼ぶ。

## Don't

- ふつうの複数行の文章に使う。それは `Textarea`（読み込みが軽い）。
- Tab でインデントできることを前提にする（Tab は次の項目へ移る）。
- 送信された `{{name}}` を、サーバーで検証せずに使う。
