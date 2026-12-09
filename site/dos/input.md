## Do

- 1 行の文字の入力に使い、`Field` で名前を付ける。
- 内容に合う `type`（email・tel・url・number・password）と `autoComplete` を付ける。
- 単位や記号は `prefix` / `suffix` に置く。

## Don't

- 日付に使う。それは `DateInput`（`type="date"` はない）。
- 複数行の文章に使う。それは `Textarea`。
- `placeholder` をラベルの代わりにする。
