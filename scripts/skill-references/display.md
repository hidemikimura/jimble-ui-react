# 表示まわり（表・アイコン・スピナー・進み具合・かんばん）

表・アイコン・スピナー・進み具合・かんばんの使い方。

## Table

- `columns`（列の定義）と `rows`（行のデータの配列）を渡すと、ネイティブの `<table>` を描く。**行のデータはアプリが持つ**。並べ替え・絞り込み・削除はアプリが行い、結果の配列を `rows` に渡す。子に `<tr>` などを書かない。
- 列の定義（`TableColumn<T>`）: `key`（行のキー。並べ替えの `key` にもなる）・`label`（見出し。`ReactNode`）・`width`（`8rem`・`20%`）・`align`（`start` / `center` / `end`。金額は `end`）・`header`（行見出し `<th scope="row">` の列）・`sortable`・`render(row, index)`（省くと `row[key]` を文字にする）。
- 表の名前は `label`（見えない `<caption>`）。**見出しの無い列を作らない。**
- **`rowKey`**（プロパティ名か `(row, index) => string`。既定は `id`、無ければ行の番号）。選択のキーにもなるので、行ごとに一意にする。
- **並べ替えはアプリの仕事**: `sortable` の見出しを押すと `onSortChange({ key, direction })` が呼ばれるだけ。アプリが並べ替えた配列を `rows` に渡す。状態は `sort`（制御）か `defaultSort`。制御で `sort` を更新しないと見出しの表示も変わらない。
- **選択**: `selectable` で行頭にチェックボックス。`selectedKeys` + `onSelectionChange(keys, rows)`（制御）か `defaultSelectedKeys`。Shift+クリックで範囲。行のチェックボックスの名前は「(header 列の値) を選択」（`header` の列を 1 つ置く。変えるなら `rowLabel`）。選んだ行を削除したら、アプリが `rows` から除き、選択も空にする。
- **大量の行**（数千〜）: `virtual`。行の高さは固定（`rowHeight`、既定 40px）、列の幅も固定、高さは `--jimble-table-max-height`（既定 24rem）。ページ内検索は描いている行にしか効かないので、絞り込みの入力欄を置く。数百行までなら付けない。
- **状態**: `loading`（薄くして `aria-busy` と「読み込み中」）。0 件は「データがありません」。`empty` で差し替え（`EmptyState` など）、`noEmpty` で出さない。
- `stickyHeader` + `--jimble-table-max-height` で見出しを固定。`striped` で 1 行おきに背景。
- **セルの結合（`colspan` / `rowspan`）と 2 段の見出しは無い**（元の Web Components 版の `colspan` は移植していない）。2 段の見出しは `label` に `ReactNode` を渡して 1 つの見出しの中で書く。合計の行は、計算した行を `rows` の最後に足す。
- ページ送りは `Pagination` を表の下（`Card` の `footer` など）に置き、アプリが `rows` を切り出す。

## Icon

- `@hidemikimura/jimble-ui-react/icons` から**名前付きで import したアイコン**を、`<Icon icon={check} />` に渡す（文字列の `name` は無い）。使った分だけバンドルに入る。
- 色は文字色に従う。`size`（`sm` 1rem / `md` 1.25rem / `lg` 1.5rem / `xl` 2rem）。
- **意味を持つときだけ `label`**（`role="img"`）。隣に同じ意味の文字があるときは付けない（`aria-hidden` になる）。アイコンだけのボタンは、**ボタンに `aria-label`**。
- 部品の差し込み口にもそのまま渡す（`<Button prefix={<Icon icon={plus} />}>`・`NavItem` の `icon` など）。
- **import できる名前は次の一覧だけ**（推測しない。無い名前は型の検査とビルドで失敗する）。Heroicons v2（20px 塗り）の一部:

  `adjustmentsHorizontal`・`archiveBox`・`arrowDownTray`・`arrowDown`・`arrowLeft`・`arrowPath`・`arrowRight`・`arrowTopRightOnSquare`・`arrowUpTray`・`arrowUp`・`banknotes`・`bars3`・`bell`・`bolt`・`bookmark`・`buildingOffice`・`calendarDays`・`calendar`・`chartBar`・`chatBubbleLeft`・`checkCircle`・`check`・`chevronDown`・`chevronLeft`・`chevronRight`・`chevronUpDown`・`clipboardDocument`・`clipboard`・`clock`・`cloud`・`codeBracket`・`cog6Tooth`・`commandLine`・`computerDesktop`・`cpuChip`・`creditCard`・`cube`・`currencyYen`・`devicePhoneMobile`・`documentText`・`document`・`ellipsisHorizontal`・`ellipsisVertical`・`envelope`・`exclamationCircle`・`exclamationTriangle`・`eyeSlash`・`eye`・`faceSmile`・`flag`・`folder`・`funnel`・`globeAlt`・`handThumbDown`・`handThumbUp`・`heart`・`home`・`identification`・`inbox`・`informationCircle`・`key`・`language`・`link`・`listBullet`・`lockClosed`・`lockOpen`・`magnifyingGlass`・`mapPin`・`minusCircle`・`minus`・`noSymbol`・`paperClip`・`pencilSquare`・`pencil`・`phone`・`photo`・`plusCircle`・`plus`・`power`・`printer`・`puzzlePiece`・`questionMarkCircle`・`queueList`・`rectangleStack`・`server`・`share`・`shieldCheck`・`shoppingCart`・`spinner`・`squares2x2`・`star`・`swatch`・`tableCells`・`tag`・`trash`・`truck`・`tv`・`userCircle`・`userGroup`・`userPlus`・`user`・`users`・`wrenchScrewdriver`・`xCircle`・`xMark`

- 名前が自分の変数とぶつかるなら別名で import する（`import { tag as tagIcon } from '@hidemikimura/jimble-ui-react/icons'`）。kebab-case の名前の一覧が要るなら `ICON_NAMES` と型 `IconName`。
- 一覧に無いアイコンは、登録せず `IconDef`（`{ name, viewBox, fill, body }`）のオブジェクトを `icon` に渡す。`body` には静的な SVG の文字列だけを書く（利用者の入力を入れない）。

## Spinner

- 読み込み中の表示。既定で `role="status"` と「読み込み中」（`label` で変える）。
- 隣に「保存しています…」などの文字があるときは `decorative`。`size`（sm / md / lg）・`variant`（`current` / `primary`）。
- ボタンの読み込み中は `Button` の `loading`（スピナーを自分で置かない）。読み込み中の形を見せるなら `Skeleton`（読み上げに出ないので、包む要素に `aria-busy`）。

## Progress

- `value`（0〜`max`、既定 100）の割合の棒。`value` が `undefined` / `null` だと不確定（動き続ける）。
- 名前が必要: `label`（表示する）か `aria-label`。`showValue` で割合。`variant`（primary / success / warning / danger）。
- 数秒で終わるなら `Spinner`。

## Kanban

- `Kanban` > `KanbanColumn`（`value`・`heading`・`actions`・`empty`）> `KanbanCard`（`value`・`label`・`locked`、中身は自由な JSX）。
- **並びはアプリが持つ（制御）**。state は `KanbanBoard`（`{ 列の value: [カードの value, …] }`）。カードを動かそうとすると `onCardMove(move)`（`move.value` / `from` / `to` / `index`）が呼ばれ、**state を更新しないとカードは動かない**。
- 新しい並びは `moveCard(board, move, keyOf?)` で作る（元を変えない）。カードのデータの配列を持つなら `keyOf` で value を取り出す。
- 断るとき（移せない列・サーバーが断った）は、state を更新せず `move.preventDefault()`（「移動できませんでした」と読み上げる）。保存が後で失敗したら、アプリが並びを戻す。
- `readonly` で全体を閲覧専用、`locked` でそのカードだけ固定。
- ドラッグ（タッチは長押し）・カードの移動ボタン・Alt+矢印キーで動かせる。列の幅は `--jimble-kanban-column-width`。

### 並べ替えできる表

{{example:table/basic}}

### 行を選べる表（一括操作）

{{example:table/selectable}}

### 空の表

{{example:table/empty}}

### アイコンの使い方

{{example:icon/usage}}

### かんばん（移動を断る・保存する）

{{example:kanban/events}}
