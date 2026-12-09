## Do

- 多くの候補から、いくつかを選んで並べる（表示する列・権限）に使う。
- 左右の一覧の名前を `availableLabel` / `selectedLabel` で付ける。
- 選んだ順に意味があるときは `reorderable`。

## Don't

- 選択肢が少ないときに使う。それは `Checkbox` の並び、または `Combobox` の `multiple`。
- 値を `onValueChange` の配列以外（右の一覧の DOM）から読む。
- 上限があるのに `maxItems` を付けず、送信してから断る。
