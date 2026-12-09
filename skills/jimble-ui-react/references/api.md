<!-- 生成物: scripts/gen-skill.ts が作る。直接編集しない。 -->

# 全部品の props

部品のソースの型と JSDoc から生成した一覧。ここに無い prop を推測で書かない。

## Alert

`import { Alert } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/alert/

ページ内の通知。danger / warning は role="alert"（即時に読み上げ）、それ以外は role="status"。 色だけで種別を伝えないよう、種別名（「エラー」など）を視覚的に隠したテキストで補う。

| prop | 型 | 説明 |
| --- | --- | --- |
| `actions` | `ReactNode` | 本文の下に置く操作（元の actions スロット） |
| `classNames` | `Partial<Record<AlertPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultOpen` | `boolean` | 最初に表示するか（非制御）。既定は true |
| `dismissible` | `boolean` | 閉じるボタンを表示する |
| `icon` | `ReactNode` | 既定のアイコンの差し替え（元の icon スロット） |
| `onDismiss` | `() => void` | 閉じるボタンが押された（元の jimble-dismiss）。閉じさせたくないときは `open` で制御する |
| `open` | `boolean` | 表示するか（制御）。閉じるボタンを押しても、親が false にするまで消えない |
| `title` | `ReactNode` | 見出し（元の title スロット） |
| `variant` | `"info" \| "success" \| "warning" \| "danger"` | 種別。未知の値は info にフォールバックする |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## AppShell

`import { AppShell } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/app-shell/

管理画面の枠組み: 上部のヘッダー、左のサイドバー、本文。ページに 1 つだけ置く。

| prop | 型 | 説明 |
| --- | --- | --- |
| `banner` | `ReactNode` | ヘッダーの上に、幅いっぱいで出す知らせ（Banner など）。スクロールすると流れて消える。元の banner スロット |
| `children` | `ReactNode` | 本文（main の中）。本文の中に自分で `<main>` を書かない |
| `classNames` | `Partial<Record<AppShellPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultSidebarCollapsed` | `boolean` | 最初に細い表示にするか（非制御） |
| `defaultSidebarOpen` | `boolean` | 最初にドロワーを開いているか（非制御） |
| `header` | `ReactNode` | ヘッダーの内容（ロゴ、検索、ユーザーメニューなど）。元の header スロット |
| `onSidebarOpenChange` | `(open: boolean) => void` | ドロワーの開閉が変わろうとしたとき（元の jimble-open / jimble-close）。広い画面になって閉じたときも呼ぶ |
| `onSidebarToggle` | `(collapsed: boolean) => void` | 切り替えボタンで、細い / 広いが切り替わったとき（元の jimble-sidebar-toggle）。状態の保存はアプリの役目 |
| `sidebar` | `ReactNode` | サイドバーの内容（SidebarNav など）。元の sidebar スロット |
| `sidebarCollapsed` | `boolean` | サイドバーを、アイコンだけの細い表示にしているか（制御。広い画面のみ）。onSidebarToggle と組で使う |
| `sidebarCollapsible` | `boolean` | ヘッダーに、サイドバーの幅を切り替えるボタンを出す（広い画面のみ） |
| `sidebarOpen` | `boolean` | 狭い画面で、サイドバーのドロワーを開いているか（制御）。onSidebarOpenChange と組で使う |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Avatar

`import { Avatar } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/avatar/

人（担当者・作成者・ユーザー）を、画像か頭文字の小さな丸で示す。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<AvatarPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `decorative` | `boolean` | 読み上げから外す（隣に名前の文字があるとき） |
| `name` | `string` | 名前（頭文字と、読み上げる名前） |
| `shape` | `"circle" \| "square"` | `circle`（人。既定）か `square`（組織・プロジェクト） |
| `size` | `"sm" \| "md" \| "lg"` | 大きさ: 24 / 32 / 40px。既定は md |
| `src` | `string` | 画像の URL。読めなかったときは頭文字に戻る |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## AvatarGroup

`import { AvatarGroup } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/avatar/

アバターを重ねて並べる。`max` を超えた分は隠し、「+N」を出す。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<AvatarGroupPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `label` | `string` | 群の名前（例: 担当者）。付けると `role="group"` の名前になる |
| `max` | `number` | 並べる数の上限。超えた分は「+N」にまとめる。既定は 5 |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Badge

`import { Badge } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/badge/

状態やカテゴリを示す小さなラベル。色だけで意味を伝えないよう、必ず文字を含めること。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<BadgePart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `dot` | `boolean` | ラベルの前に、色の丸を出す（読み上げには含めない） |
| `prefix` | `ReactNode` | ラベルの前のアイコンなど（元の prefix スロット） |
| `size` | `"sm" \| "md"` | 大きさ。既定は md |
| `variant` | `"info" \| "success" \| "warning" \| "danger" \| "neutral" \| "primary"` | 意味（トーン）。未知の値は neutral にフォールバックする |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Banner

`import { Banner } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/banner/

画面のいちばん上に、幅いっぱいで出す知らせ（保守の予定・契約の期限切れ・障害など、アプリ全体に関わること）。 ページの一部への知らせは `Alert`、操作の結果は通知（toast）。

| prop | 型 | 説明 |
| --- | --- | --- |
| `actions` | `ReactNode` | 本文の横に置く操作（元の actions スロット） |
| `children` | `ReactNode` | 本文（1 文程度。リンクは直下に置く） |
| `classNames` | `Partial<Record<BannerPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultOpen` | `boolean` | 最初に表示するか（非制御）。既定は true |
| `dismissible` | `boolean` | 閉じるボタンを表示する |
| `icon` | `ReactNode` | 既定のアイコンの差し替え（元の icon スロット） |
| `onDismiss` | `() => void` | 閉じるボタンが押された（元の jimble-dismiss）。閉じさせたくないときは `open` で制御する |
| `open` | `boolean` | 表示するか（制御）。閉じるボタンを押しても、親が false にするまで消えない |
| `variant` | `"info" \| "warning" \| "danger"` | 意味の種類。未知の値は info にフォールバックする |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Breadcrumb

`import { Breadcrumb } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/breadcrumb/

パンくずリスト。`nav` ランドマークの中に順序付きリストで `BreadcrumbItem` を並べる。現在のページを最後に置く。

| prop | 型 | 説明 |
| --- | --- | --- |
| `children` | `ReactNode` | BreadcrumbItem を並べる。現在のページを最後に置く |
| `classNames` | `Partial<Record<BreadcrumbPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `label` | `string` | nav の名前。省略すると「パンくずリスト」（辞書の breadcrumb.label） |
| `renderLink` | `BreadcrumbRenderLink` | 全項目のリンクの描き方（ルーターの Link など）。項目の renderLink が優先する |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## BreadcrumbItem

`import { BreadcrumbItem } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/breadcrumb/

パンくずの 1 項目。`href` があればリンク。`href` が無い最後の項目（または `current`）は現在のページ

| prop | 型 | 説明 |
| --- | --- | --- |
| `children` | `ReactNode` | 項目の文字 |
| `classNames` | `Partial<Record<BreadcrumbItemPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `current` | `boolean` | 現在のページ（aria-current="page"）。href があってもリンクにしない |
| `href` | `string` | リンク先。無い最後の項目（または current）は現在のページ |
| `renderLink` | `BreadcrumbRenderLink` | この項目のリンクの描き方（ルーターの Link など）。省略すると親の renderLink、それも無ければ `<a>` |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Button

`import { Button } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/button/

ボタン。操作の実行・ページ遷移に使う。`href` があるとリンク（`<a>`）として描画する。

| prop | 型 | 説明 |
| --- | --- | --- |
| `block` | `boolean` | 幅いっぱいに広げる |
| `children` | `ReactNode` | ボタンの文字（ラベル） |
| `classNames` | `Partial<Record<ButtonPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `disabled` | `boolean` | 操作不可。フォーカスもできない |
| `href` | `string` | リンク先。付けると `<a>` として描画する（`target`・`rel` などのリンクの属性も受け取る） |
| `iconOnly` | `boolean` | アイコンのみ（正方形）。aria-label が必須 |
| `loading` | `boolean` | 処理中。クリック無効・スピナー表示。フォーカスは維持する |
| `prefix` | `ReactNode` | ラベルの前のアイコンなど（元の prefix スロット） |
| `size` | `"sm" \| "md" \| "lg"` | 高さ 32 / 36 / 40px。既定は md |
| `suffix` | `ReactNode` | ラベルの後のアイコンなど（元の suffix スロット） |
| `type` | `"button" \| "submit" \| "reset"` | ネイティブと違い既定は button（誤送信を避ける） |
| `variant` | `"danger" \| "primary" \| "secondary" \| "ghost"` | 見た目。既定は secondary |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Card

`import { Card } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/card/

関連する情報をまとめる面。ヘッダー・フッターは中身があるときだけ描画する。 枠の色は `--jimble-color-ring-card`、ヘッダー・フッターの区切り線の色は `--jimble-color-ring-divider` で変える。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<CardPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `footer` | `ReactNode` | フッター（操作ボタンなど）。元の footer スロット。渡したときだけ描画する |
| `header` | `ReactNode` | ヘッダー（見出しや操作）。元の header スロット。渡したときだけ描画する |
| `stickyFooter` | `boolean` | フッターを、スクロールする親の下端に貼り付ける |
| `stickyHeader` | `boolean` | ヘッダーを、スクロールする親の上端に貼り付ける |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Checkbox

`import { Checkbox } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/checkbox/

チェックボックス。ネイティブの `<input type="checkbox">` を使い、チェック時のみ `value`（既定 "on"）を送信する。 `ref` と、残りの props はネイティブの input に渡す。`className` は root の label に足す。

| prop | 型 | 説明 |
| --- | --- | --- |
| `checked` | `boolean` | チェック状態（制御）。onChange と一緒に使う |
| `children` | `ReactNode` | ラベル。無いときは aria-label か外側の <label> で名前を付ける |
| `classNames` | `Partial<Record<CheckboxPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultChecked` | `boolean` | 初期のチェック状態（非制御）。フォームの reset でここに戻る |
| `indeterminate` | `boolean` | 部分選択の表示。ユーザーが操作するとネイティブと同様に解除される（prop が変わると再び反映） |
| `invalid` | `boolean` | エラー表示にする（Field の外で使うとき） |
| `onChange` | `(checked: boolean, event: ChangeEvent<HTMLInputElement>) => void` | チェック状態が変わった。第 1 引数は新しい状態 |
| `size` | `"sm" \| "md" \| "lg"` | 大きさ。既定は md |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## CodeEditor

`import { CodeEditor } from '@hidemikimura/jimble-ui-react/code-editor'` — https://hidemikimura.github.io/jimble-ui-react/components/code-editor/

コード・テンプレートの編集欄（CodeMirror 6）。`{{name}}` の変数をチップで見せ、`{{` の入力か Ctrl+Space で変数の候補を出す。`language` で HTML・JSON を色分けする。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<CodeEditorPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultValue` | `string` | 初期値（非制御）。フォームの reset でこの値に戻る |
| `disabled` | `boolean` | 編集できず、送信されない |
| `form` | `string` | 送信先のフォームの id（エディタの外にあるフォームに結び付けるとき） |
| `invalid` | `boolean` | エラー表示にする（Field の中では自動で決まる） |
| `language` | `"html" \| "text" \| "json"` | 色分けする言語。既定は text |
| `lineNumbers` | `boolean` | 行番号を出す |
| `name` | `string` | フォーム送信の名前 |
| `onCommit` | `(value: string) => void` | 値を変えて、フォーカスが外れた（元の change イベント） |
| `onValueChange` | `(value: string) => void` | 利用者の編集・変数の挿入で値が変わった（元の input イベント）。value の変更では呼ばれない |
| `placeholder` | `string` | 空のときに出す文字 |
| `readOnly` | `boolean` | 読み取り専用。送信対象・フォーカス可・変更不可 |
| `ref` | `Ref<CodeEditorHandle>` | 命令的な API（view・focus・insertVariable） |
| `required` | `boolean` | 必須（Field の required でも必須になる）。readOnly・disabled のときは検証しない |
| `rows` | `number` | 最小の行数（高さ）。既定は 6 |
| `size` | `"sm" \| "md" \| "lg"` | 左右の余白と文字の大きさ。既定は md |
| `value` | `string` | 現在の値（制御）。undefined なら非制御 |
| `variablePrefix` | `string` | 変数の開きの区切り。既定は `{{` |
| `variables` | `readonly CodeEditorVariable[]` | 挿入・補完できる変数 |
| `variableSuffix` | `string` | 変数の閉じの区切り。既定は `}}` |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## ColorInput

`import { ColorInput } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/color-input/

色の入力。`#rrggbb` を入力するか、ポップアップで色相・彩度・明度のスライダー、または候補の色から選ぶ。 値は小文字の `#rrggbb`（例: `#4f46e5`）。`name` を付けると、名前付きの hidden input で普通のフォーム送信に乗る。

| prop | 型 | 説明 |
| --- | --- | --- |
| `alpha` | `boolean` | 透明度も選べるようにする（不透明度のスライダーが加わり、値が `#rrggbbaa` になることがある） |
| `classNames` | `Partial<Record<ColorInputPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultOpen` | `boolean` | 最初に開いているか（非制御） |
| `defaultValue` | `string` | 最初の色（非制御）。フォームの reset でもこの色に戻る |
| `form` | `string` | 属するフォームの id（ネイティブの form 属性） |
| `invalid` | `boolean` | エラー表示にする（Field の中では自動） |
| `name` | `string` | 送信するときの名前。未選択（または不正な入力）なら送信されない |
| `onOpenChange` | `(open: boolean) => void` | ポップアップの開閉が変わったとき |
| `onValueChange` | `(value: string) => void` | 値が変わったとき（入力・スライダーの操作ごと。元の input イベント）。形式が不正な入力の間は空文字 |
| `onValueCommit` | `(value: string) => void` | 入力が確定したとき（blur・Enter・スライダーを離す・候補の選択・クリア。元の change イベント） |
| `open` | `boolean` | ポップアップを開いているか（制御） |
| `presets` | `string \| readonly string[]` | 候補の色。空白・カンマ区切りの文字列か配列。未指定なら既定の 12 色。`alpha` でなければ 8 桁の色は除く |
| `size` | `"sm" \| "md" \| "lg"` | 高さ 32 / 36 / 40px。既定は md |
| `value` | `string` | 現在の色（制御）。小文字の `#rrggbb`（`alpha` で透けた色なら `#rrggbbaa`）。未選択は空文字 |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Combobox

`import { Combobox } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/combobox/

絞り込みできるセレクト（WAI-ARIA の combobox・list autocomplete パターン）。文字を入力すると候補が絞られ、 選択肢から選ぶ。フォーカスは入力欄に残し、`aria-activedescendant` で候補を指す。 選択肢は `ComboboxOption`（keywords・group 付き）か Select の `Option`、または `items` で渡す。

| prop | 型 | 説明 |
| --- | --- | --- |
| `children` | `ReactNode` | 選択肢（ComboboxOption、または Select の Option）。直接の子（Fragment・配列は可）だけを扱う |
| `classNames` | `Partial<Record<ComboboxPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `clearable` | `boolean` | 選択を解除するボタンを出す |
| `creatable` | `boolean` | 一覧にない文字を項目として追加できる |
| `create` | `ComboboxCreator` | 追加する項目の作り方。未指定なら、入力した文字が値と表示になる |
| `defaultOpen` | `boolean` | 最初に開いているか（非制御） |
| `defaultValue` | `string \| readonly string[]` | 最初に選ばれている値（非制御）。フォームの reset でもこの値に戻る |
| `filter` | `ComboboxFilter` | 独自の絞り込み。指定すると `match` と `keywords` は使われない |
| `form` | `string` | 属するフォームの id（ネイティブの form 属性） |
| `invalid` | `boolean` | エラー表示にする（Field の中では自動） |
| `items` | `readonly ComboboxItem[]` | children の代わり（または追加）の項目。`load` を使うとき、選択済みの項目の表示にも使う |
| `load` | `ComboboxLoader` | 入力した文字から候補を取得する関数。指定すると絞り込みは行わず、返した項目をそのまま表示する |
| `loadDelay` | `number` | `load` を呼ぶまでの待ち時間（ミリ秒）。既定 250 |
| `loadMinLength` | `number` | `load` を呼ぶ最小の文字数。既定 0（開いただけで呼ぶ） |
| `match` | `"contains" \| "starts-with"` | 一致のさせ方。`contains`（含む・既定）または `starts-with`（前方一致） |
| `maxItems` | `number` | 選べる数の上限（複数選択）。上限に達すると、ほかの候補は選べなくなる |
| `multiple` | `boolean` | 単一選択（既定） |
| `name` | `string` | 送信するときの名前。選ばれた値ごとに hidden input を出す（未選択なら送信されない） |
| `onCreate` | `(item: ComboboxItem) => void` | 一覧にない項目を追加したとき（元の jimble-create） |
| `onLoadError` | `(error: unknown) => void` | `load` が失敗したとき（元の jimble-load-error） |
| `onOpenChange` | `(open: boolean) => void` | 候補の開閉が変わったとき |
| `onReorder` | `(values: string[]) => void` | チップを並べ替えたとき（元の jimble-reorder）。新しい順の値 |
| `onSearch` | `(query: string) => void` | 入力で検索語が変わったとき（元の jimble-search。値は変わっていない） |
| `onValueChange` | `(value: string) => void \| (value: string[]) => void` | 選択が変わったとき（文字の入力では呼ばれない） |
| `open` | `boolean` | 候補を開いているか（制御） |
| `reorderable` | `boolean` | 選んだ項目（チップ）を並べ替えられる。Alt+左右の矢印キー、ドラッグ、前へ/後ろへボタン |
| `required` | `boolean` | 必須。未選択だと送信できない（Field の中では Field の required も効く） |
| `searchGroup` | `boolean` | グループ名も絞り込みの対象にする。既定はしない |
| `size` | `"sm" \| "md" \| "lg"` | 高さ 32 / 36 / 40px。既定は md |
| `value` | `string \| readonly string[]` | 選ばれている値（制御）。未選択は空文字 |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## ComboboxOption

`import { ComboboxOption } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/combobox/

コンボボックスの選択肢（元の `jimble-option` の keywords / group 付き）。`Combobox` の直接の子 （Fragment・配列は可）として書く。これ自体は何も描画しない「データ」で、候補は Combobox が描く （元も `<slot hidden>` でデータとして読み、Shadow 内に写して描画していた）。

| prop | 型 | 説明 |
| --- | --- | --- |
| `children` | `ReactNode` | 表示する文字（文字列として扱う。要素を入れても、中の文字だけが使われる） |
| `disabled` | `boolean` | 選べない候補。矢印キーでも飛ばす |
| `group` | `string` | 候補のグループ名。同じ名前の候補が見出し付きでまとまる |
| `keywords` | `string` | 絞り込みで一致させる、読みなどの追加の語。空白・カンマ区切り（例: `とうきょう tokyo`） |
| `value` | `string` | 送信される値。省略すると表示している文字が値になる |

## CommandPalette

`import { CommandPalette } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/command-palette/

コマンドパレット。管理画面のどこからでも、ページや操作を名前で探して実行する、モーダルの検索窓。 中は WAI-ARIA の combobox（入力欄 + 候補の一覧）で、フォーカスは入力欄のまま ↑↓ で候補を選び、Enter で実行する。

| prop | 型 | 説明 |
| --- | --- | --- |
| `children` | `ReactNode` | `Command` |
| `classNames` | `Partial<Record<CommandPalettePart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `commands` | `CommandItem[]` | コマンドの配列（子の `Command` の後に並ぶ） |
| `defaultOpen` | `boolean` | 最初に開いているか（非制御） |
| `empty` | `ReactNode` | 一致するものが無いときの表示。省略すると「一致するものがありません」 |
| `hotkey` | `string` | 開閉のショートカット（例 `mod+k`。`mod` は macOS で ⌘、ほかで Ctrl）。付けたときだけ効く |
| `label` | `string` | パレットの名前（読み上げ）。省略すると「コマンド」 |
| `load` | `CommandLoader` | 検索語からコマンドを返す関数（サーバーで探す）。付けると、子と `commands` は使わない |
| `loadDelay` | `number` | `load` を呼ぶまでの待ち時間（ミリ秒）。既定は 250 |
| `loadMinLength` | `number` | `load` を呼ぶ最小の文字数。既定は 0 |
| `onClose` | `(reason: CommandPaletteCloseReason) => void` | 閉じた（元の jimble-close） |
| `onLoadError` | `(error: unknown) => void` | `load` が失敗した（元の jimble-load-error） |
| `onNavigate` | `(href: string) => void` | `href` のあるコマンドを選んで閉じたあとの移動（ルーターに渡すなど）。省略すると `location.assign()` |
| `onOpenChange` | `(open: boolean, reason: CommandPaletteOpenChangeReason) => void` | 利用者の操作（ショートカット・Esc・背景クリック・選択）で開閉が変わろうとしたとき |
| `onSearch` | `(query: string) => void` | 検索語が変わった（元の jimble-search） |
| `onSelect` | `(value: string, details: CommandSelectDetails) => void` | コマンドが選ばれた（元の jimble-select）。`details.preventDefault()` すると閉じない・移動しない |
| `open` | `boolean` | 開いているか（制御）。onOpenChange と組で使う |
| `placeholder` | `string` | 入力欄の案内。省略すると「コマンドやページを検索」 |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Command

`import { Command } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/command-palette/

コマンドパレットのコマンド 1 つ。`CommandPalette` の子として書く（画面には出ない。パレットが描く）。 名前は `label`、無ければ中身の文字。

| prop | 型 | 説明 |
| --- | --- | --- |
| `children` | `ReactNode` | 名前（文字） |
| `disabled` | `boolean` | 選べない |
| `group` | `string` | グループ名。同じ名前のコマンドが見出し付きでまとまる |
| `href` | `string` | 選んだら、閉じたあとにこのページへ移動する |
| `icon` | `ReactNode` | 名前の前のアイコン（`<Icon icon={…} />` など） |
| `keywords` | `string` | 絞り込みで一致させる追加の語（読みなど。空白・カンマ区切り） |
| `label` | `string` | 名前。省略すると children の文字 |
| `onSelect` | `(value: string, details: CommandSelectDetails) => void` | このコマンドを選んだとき（パレットの `onSelect` より先に呼ぶ） |
| `shortcut` | `string` | 右に表示するショートカット（表示だけ。例 `⌘N`） |
| `value` | `string` | 値（無ければ名前） |

## DateInput

`import { DateInput } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/date-input/

日付・日時・期間の入力。テキスト欄に入力するか、カレンダー（と時刻の欄）から選ぶ。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<DateInputPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultOpen` | `boolean` | 最初に開いているか（非制御） |
| `defaultValue` | `string` | 最初の値（非制御）。フォームの reset でもこの値に戻る |
| `firstDayOfWeek` | `number` | 週の最初の曜日（0=日曜、1=月曜 …）。既定 0 |
| `form` | `string` | 属するフォームの id（ネイティブの form 属性） |
| `invalid` | `boolean` | エラー表示にする（Field の中では、触れた後の検証結果から自動で決まる） |
| `max` | `string` | 選べる最大（`YYYY-MM-DD` または `YYYY-MM-DDTHH:mm`） |
| `min` | `string` | 選べる最小（`YYYY-MM-DD` または `YYYY-MM-DDTHH:mm`） |
| `minuteStep` | `number` | 分の刻み。既定 1 |
| `months` | `number` | 並べて表示する月の数（1〜3）。既定 1 |
| `name` | `string` | 送信するときの名前。値は ISO の文字列 1 つ（期間も `開始/終了` の 1 つ）。空なら送信されない |
| `onOpenChange` | `(open: boolean) => void` | カレンダーの開閉が変わったとき |
| `onValueChange` | `(value: string) => void` | 値が変わるたび（元の input イベント）。値そのものを受け取る |
| `onValueCommit` | `(value: string) => void` | 入力が確定したとき（元の change イベント。blur・Enter・カレンダーで選択・時刻の欄から離れた・クリア）。期間は終了まで選んだとき |
| `open` | `boolean` | カレンダーを開いているか（制御） |
| `pickerOnly` | `boolean` | 手入力を不可にし、カレンダーからだけ選ばせる。入力欄のクリック・Space・↓ で開き、Backspace / Delete で消せる |
| `range` | `boolean` | 期間（開始と終了）を選ぶ |
| `size` | `"sm" \| "md" \| "lg"` | 高さ 32 / 36 / 40px。既定は md |
| `time` | `boolean` | 時刻（時・分）も選ぶ |
| `value` | `string` | 値（制御）。日付は `YYYY-MM-DD`、`time` なら `YYYY-MM-DDTHH:mm`、`range` なら `開始/終了` （例: `2026-09-01/2026-09-10`）。未入力・不正・期間の途中は空文字 |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## DescriptionList

`import { DescriptionList } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/description-list/

項目名と値の一覧（詳細画面など）。`DescriptionItem` を並べる。ネイティブの `<dl>` / `<dt>` / `<dd>` で描く。 広い画面では項目名を左の列に、狭い画面では値の上に置く（`layout="vertical"` で常に縦）。

| prop | 型 | 説明 |
| --- | --- | --- |
| `layout` | `"horizontal" \| "vertical"` | horizontal（広い画面で 2 列）/ vertical（常に縦）。既定は horizontal |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## DescriptionItem

`import { DescriptionItem } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/description-list/

一覧の 1 項目。項目名は `label`、値は `children`。 `<div>`（display: contents）の中に `<dt>` と `<dd>` を置く（`<dl>` の中で組をまとめる正しい書き方）。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<DescriptionItemPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `label` | `ReactNode` | 項目名（元の label 属性・label スロット） |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Dialog

`import { Dialog } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/dialog/

モーダルダイアログ。ネイティブの `<dialog>` の `showModal()` を使うので、背面の inert 化・ フォーカスの閉じ込め・トップレイヤー表示はブラウザが行う。

| prop | 型 | 説明 |
| --- | --- | --- |
| `alert` | `boolean` | 確認など、応答が必須のもの。role="alertdialog" になり、背景クリックでは閉じない |
| `children` | `ReactNode` | 本文 |
| `classNames` | `Partial<Record<DialogPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultOpen` | `boolean` | 最初に開いているか（非制御） |
| `description` | `ReactNode` | 説明。aria-describedby で結び付く（本文の先頭に出す） |
| `footer` | `ReactNode` | フッター（操作ボタンなど） |
| `hideCloseButton` | `boolean` | 閉じるボタンを出さない |
| `onClose` | `(reason: DialogCloseReason, returnValue: string) => void` | 閉じた（元の jimble-close）。`<form method="dialog">` の returnValue も渡す |
| `onCloseRequest` | `(request: DialogCloseRequest) => void` | 閉じようとしている（元の jimble-close-request）。`preventDefault()` すると閉じない |
| `onOpenChange` | `(open: boolean, reason: DialogCloseReason) => void` | 利用者の操作（Esc・背景クリック・閉じるボタン・data-dialog-close）で開閉が変わろうとしたとき |
| `open` | `boolean` | 開いているか（制御）。onOpenChange と組で使う |
| `size` | `"sm" \| "md" \| "lg"` | 幅: 24 / 32 / 42rem（画面より狭いときは画面に収まる）。既定は md |
| `staticBackdrop` | `boolean` | 背景クリックで閉じない |
| `title` | `ReactNode` | 見出し。ダイアログの名前になる（aria-labelledby） |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Drawer

`import { Drawer } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/drawer/

画面の端から出るモーダルのパネル（サイドモーダル・ドロワー・ボトムシート）。 `Dialog` と同じくネイティブの `<dialog>` の `showModal()` を使う。開閉・`onCloseRequest`・ `data-dialog-close`・`title` / `footer`・フォーカスの閉じ込めと復帰・Esc・背景クリック・IME の扱いは `Dialog` と同じ。

| prop | 型 | 説明 |
| --- | --- | --- |
| `alert` | `boolean` | 確認など、応答が必須のもの。role="alertdialog" になり、背景クリックでは閉じない |
| `children` | `ReactNode` | 本文 |
| `classNames` | `Partial<Record<DialogPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultOpen` | `boolean` | 最初に開いているか（非制御） |
| `description` | `ReactNode` | 説明。aria-describedby で結び付く（本文の先頭に出す） |
| `footer` | `ReactNode` | フッター（操作ボタンなど） |
| `hideCloseButton` | `boolean` | 閉じるボタンを出さない |
| `onClose` | `(reason: DialogCloseReason, returnValue: string) => void` | 閉じた（元の jimble-close）。`<form method="dialog">` の returnValue も渡す |
| `onCloseRequest` | `(request: DialogCloseRequest) => void` | 閉じようとしている（元の jimble-close-request）。`preventDefault()` すると閉じない |
| `onOpenChange` | `(open: boolean, reason: DialogCloseReason) => void` | 利用者の操作（Esc・背景クリック・閉じるボタン・data-dialog-close）で開閉が変わろうとしたとき |
| `open` | `boolean` | 開いているか（制御）。onOpenChange と組で使う |
| `placement` | `"end" \| "start" \| "top" \| "bottom"` | 出る位置。`end`（右。既定）・`start`（左）・`top`・`bottom` |
| `size` | `"sm" \| "md" \| "lg"` | 横幅（start / end のとき）: 20 / 28 / 40rem。既定は md |
| `staticBackdrop` | `boolean` | 背景クリックで閉じない |
| `title` | `ReactNode` | 見出し。ダイアログの名前になる（aria-labelledby） |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## DropdownMenu

`import { DropdownMenu } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/dropdown-menu/

ドロップダウンメニュー（WAI-ARIA の menu button パターン）。トリガーは `trigger` に、項目は `MenuItem` で書く。 メニューは Popover API のトップレイヤーに表示され、位置は CSS Anchor Positioning で決まる（画面の端では反転する）。

| prop | 型 | 説明 |
| --- | --- | --- |
| `trigger`（必須） | `ReactElement` | メニューを開くボタン（Button など）。aria-haspopup="menu" / aria-expanded / aria-controls が足される |
| `children` | `ReactNode` | 項目（MenuItem / MenuSeparator） |
| `classNames` | `Partial<Record<DropdownMenuPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultOpen` | `boolean` | 最初に開いているか（非制御） |
| `label` | `string` | メニューの名前。省略するとトリガー（aria-labelledby）が名前になる |
| `onClose` | `(reason: MenuCloseReason) => void` | 閉じたとき（理由つき。元の jimble-close） |
| `onOpenChange` | `(open: boolean) => void` | 開閉が変わったとき |
| `onSelect` | `(value: string, event: MenuSelectEvent) => void` | 項目が選ばれたとき（サブメニューの項目も含む。元の jimble-select）。`event.preventDefault()` で閉じない |
| `open` | `boolean` | 開いているか（制御） |
| `placement` | `"bottom-start" \| "bottom-end" \| "top-start" \| "top-end"` | メニューを開く位置。画面に収まらないときは反転する。既定は bottom-start |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## MenuItem

`import { MenuItem } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/dropdown-menu/

メニューの項目（元の jimble-menu-item）。`DropdownMenu` の子（または `submenu` の中）で使う。 ロールは menuitem。フォーカスの移動・選択は親のメニューが管理する。

| prop | 型 | 説明 |
| --- | --- | --- |
| `children` | `ReactNode` | 項目の内容 |
| `classNames` | `Partial<Record<MenuItemPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `disabled` | `boolean` | 選べない項目。キーボード移動・先頭文字検索でも飛ばす |
| `href` | `string` | 指定すると、選んだときにそのアドレスへ遷移する（`<a role="menuitem">` で描画する） |
| `onSelect` | `MenuSelectHandler` | この項目が選ばれたとき（メニューの onSelect より先に呼ばれる）。`event.preventDefault()` で閉じない |
| `prefix` | `ReactNode` | 前のアイコンなど（元の prefix スロット） |
| `rel` | `string` | リンクの rel |
| `submenu` | `ReactNode` | サブメニューの項目（MenuItem / MenuSeparator）。渡すと、この項目はサブメニューを開く項目になる （右に矢印が付き、選んでも onSelect は呼ばれない。入れ子にできる）。元の slot="submenu" |
| `target` | `string` | リンクの target（`_blank` なら rel="noopener" を付ける） |
| `value` | `string` | 選ばれたときに onSelect へ渡す値。既定は空文字 |
| `variant` | `"danger" \| "default"` | 破壊的な操作（削除など）は danger |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## MenuSeparator

`import { MenuSeparator } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/dropdown-menu/

メニューの区切り線（元の jimble-menu-separator）

部品自身の props はない。

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## DualListbox

`import { DualListbox } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/dual-listbox/

左右に分かれた選択（デュアルリストボックス・トランスファーリスト）。左に未選択、右に選択済みの項目を並べ、 「追加」「削除」で移す。項目は `options` で渡す。

| prop | 型 | 説明 |
| --- | --- | --- |
| `availableLabel` | `string` | 左の見出し。既定は辞書の transfer.available（「未選択項目」） |
| `classNames` | `Partial<Record<DualListboxPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultValue` | `readonly string[]` | 最初の選択済みの値（非制御）。フォームの reset でもこの値に戻る |
| `disabled` | `boolean` | 無効 |
| `form` | `string` | 属するフォームの id（ネイティブの form 属性） |
| `invalid` | `boolean` | エラー表示にする（Field の中では自動） |
| `match` | `"contains" \| "starts-with"` | 絞り込みの一致のさせ方。既定は contains（含む） |
| `maxItems` | `number` | 選べる数の上限 |
| `moveAll` | `boolean` | 「すべて追加」「すべて削除」のボタンを出す |
| `name` | `string` | 送信するときの名前。選択済みの値を 1 件ずつ同じ名前で送る |
| `onReorder` | `(values: string[]) => void` | 右の一覧を並べ替えたとき（元の jimble-reorder）。新しい順の値 |
| `onValueChange` | `(values: string[]) => void` | 選択済みの値が変わったとき（移す・並べ替え。新しい配列） |
| `options` | `readonly DualListboxItem[]` | 項目（元の jimble-option / items） |
| `reorderable` | `boolean` | 右の一覧の並べ替えを許可する（Alt+↑↓、「上へ」「下へ」、ドラッグ）。右の一覧はグループでまとめず、選んだ順に並ぶ |
| `required` | `boolean` | 必須（1 件以上）。Field の中では Field の required も効く |
| `searchGroup` | `boolean` | グループ名も絞り込みの対象にする |
| `selectedLabel` | `string` | 右の見出し。既定は辞書の transfer.selected（「選択済み項目」） |
| `size` | `"sm" \| "md" \| "lg"` | 絞り込み欄の高さ。既定は md |
| `value` | `readonly string[]` | 選択済みの値（制御）。追加した順 |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## EmptyState

`import { EmptyState } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/empty-state/

表示するものがないことを伝え、次の一歩を示す（空の一覧・検索の結果なし・まだ作っていない）。 見出し（`heading`）で何がないかを、説明（`description`）で理由や次にすることを書き、 操作（`actions`）に、最初の 1 件を作るボタンなどを置く。`children` は説明の下に置く。

| prop | 型 | 説明 |
| --- | --- | --- |
| `actions` | `ReactNode` | 操作（ボタン・リンク）。元の actions スロット |
| `classNames` | `Partial<Record<EmptyStatePart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `description` | `ReactNode` | 説明（理由や、次にすること）。元の description 属性・スロット |
| `heading` | `ReactNode` | 見出し（何がないか）。元の heading 属性・title スロット |
| `icon` | `ReactNode` | 上に出すアイコン（飾りとして読み上げない）。元の icon スロット |
| `level` | `EmptyStateLevel` | 見出しのレベル（1〜6）。既定は 2。置いた場所の見出しの構造に合わせる |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Field

`import { Field } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/field/

ラベル・ヒント・エラーを付けるための入れ物。中に置いた Input などのフォーム部品と連携する。

| prop | 型 | 説明 |
| --- | --- | --- |
| `children` | `ReactNode` | フォーム部品（Input など） |
| `classNames` | `Partial<Record<FieldPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `error` | `ReactNode` | 明示するエラー（サーバー側の検証結果など）。空なら、部品の検証メッセージ（触れた後）を表示する |
| `hint` | `ReactNode` | 補足説明。部品の aria-describedby に入る |
| `label` | `ReactNode` | ラベル。最初のフォーム部品に `<label htmlFor>` で結び付く |
| `required` | `boolean` | 必須の表示を出し、中の部品を必須にする |
| `validate` | `FieldValidator` | 独自の検証（同期）。値を受け取り、エラーメッセージ（または null など）を返す |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## FileInput

`import { FileInput } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/file-input/

ファイルの添付。ドロップエリアにファイルをドラッグ＆ドロップするか、ボタンからファイルを選ぶ。 選んだファイルは一覧に出て、個別に削除できる。

| prop | 型 | 説明 |
| --- | --- | --- |
| `accept` | `string` | 受け付けるファイル。`<input accept>` と同じ書き方（`.pdf,image/*`） |
| `actionsRef` | `Ref<FileInputActions>` | 命令的な操作（addFiles / removeFile / clear / files） |
| `classNames` | `Partial<Record<FileInputPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `disabled` | `boolean` | 追加できない |
| `files` | `readonly File[]` | 受け付けたファイル（制御）。省略すると非制御 |
| `form` | `string` | 属するフォームの id（ネイティブの form 属性） |
| `invalid` | `boolean` | エラー表示にする（Field の中では自動） |
| `maxFiles` | `number` | ファイルの最大数（`multiple` のとき） |
| `maxSize` | `number` | 1 ファイルの最大サイズ（バイト） |
| `multiple` | `boolean` | 複数のファイルを選べる。付けなければ 1 つだけ（新しく選ぶと置き換わる） |
| `name` | `string` | 送信するときの名前。無ければ送信されない |
| `onFilesChange` | `(files: File[]) => void` | 受け付けたファイルが変わったとき（追加・削除・reset。元の change イベント） |
| `onReject` | `(rejection: FileRejection) => void` | 制限に合わず追加されなかったとき（元の jimble-reject） |
| `onUploadComplete` | `(file: File, value: string \| undefined) => void` | アップロードが完了したとき（`value` は `upload` が返した値） |
| `onUploadError` | `(file: File, error: unknown) => void` | アップロードが失敗したとき |
| `onUploadStart` | `(file: File) => void` | アップロードを始めたとき |
| `preview` | `boolean` | 画像のサムネイルを出す（`blob:` の画像を許可する CSP が必要） |
| `required` | `boolean` | 必須。ファイルが無いと送信できない（Field の中では Field の required も効く） |
| `upload` | `FileUploader` | ファイルをサーバーへ送る関数。指定すると、追加されたファイルを自動で送り、フォームにはサーバーが返した値を送る |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Grid

`import { Grid } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/grid/

子の要素を、同じ間隔の格子に並べる。数字のカード、カードの一覧、2 列のフォームなどに使う。

| prop | 型 | 説明 |
| --- | --- | --- |
| `columns` | `number` | 列の数（1 以上の整数）。既定は 1 |
| `gap` | `number` | 間隔。余白の基準（--jimble-spacing、既定 4px）の何倍か（0 以上。小数も可）。既定は 4（16px） |
| `minColumnWidth` | `string` | 列の最小の幅（`16rem` など）。付けると、画面の幅に合わせて列の数が変わる（columns より優先） |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Icon

`import { Icon } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/icon/

アイコン。色は周りの文字色（`currentColor`）に従う。 `label` を付けると、その文字で読み上げられる（`role="img"`）。

| prop | 型 | 説明 |
| --- | --- | --- |
| `icon`（必須） | `IconDef` | アイコン（`import { check } from '@hidemikimura/jimble-ui-react/icons'`）。独自の IconDef も渡せる |
| `label` | `string` | 読み上げる文字。付けなければ装飾として扱う（意味を持つアイコンには必ず付ける） |
| `size` | `"sm" \| "md" \| "lg" \| "xl"` | 大きさ: 1 / 1.25 / 1.5 / 2rem。既定は md |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Input

`import { Input } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/input/

1 行のテキスト入力。ネイティブの `<input>` を枠で包んだもの。`name` で普通のフォーム送信に乗る。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<InputPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `invalid` | `boolean` | エラー表示にする（Field の中では、触れた後の検証結果や Field の error から自動で決まる） |
| `onValueChange` | `(value: string, event: ChangeEvent<HTMLInputElement>) => void` | 値が変わったときに、値そのものを受け取る（ネイティブの onChange と同時に呼ばれる） |
| `prefix` | `ReactNode` | 入力欄の前のアイコンや単位（元の prefix スロット） |
| `size` | `"sm" \| "md" \| "lg"` | 高さ 32 / 36 / 40px。ネイティブの size（文字数の幅）ではない。幅は `--jimble-input-width` で指定する |
| `suffix` | `ReactNode` | 入力欄の後の単位や操作（元の suffix スロット） |
| `type` | `"number" \| "search" \| "text" \| "email" \| "password" \| "tel" \| "url"` | 入力の種類。日付系は対象外（DateInput を使う）。既定は text |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Kanban

`import { Kanban } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/kanban/

カンバンボード。`KanbanColumn`（列）の中に `KanbanCard`（カード）を並べる。 カードは、ドラッグ（マウス・ペン・タッチの長押し）、カードの移動ボタン→「ここに移動」（ポインター 1 本）、 キーボード（Alt + 矢印で動かす、矢印でフォーカスを移す、Space / Enter で移動先の選択）で動かせる。

| prop | 型 | 説明 |
| --- | --- | --- |
| `children` | `ReactNode` | `KanbanColumn` |
| `classNames` | `Partial<Record<KanbanPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `label` | `string` | ボード全体の名前（aria-label） |
| `onCardMove` | `(move: KanbanCardMoveEvent) => void` | カードを動かそうとした（ドラッグ・移動ボタン・キーボード）。並びは利用者が持つ（制御）ので、 ここで状態を更新するとカードが動く（`moveCard()` が使える）。断るときは `preventDefault()`。 |
| `readonly` | `boolean` | 動かせなくする（閲覧だけ） |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## KanbanColumn

`import { KanbanColumn } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/kanban/

カンバンの列。`Kanban` の子。ロールは group で、名前は「見出し（件数）」。

| prop | 型 | 説明 |
| --- | --- | --- |
| `value`（必須） | `string` | 列を識別する値（ボードの中で一意）。`onCardMove` の `from` / `to` になる |
| `actions` | `ReactNode` | 見出しの右に置く操作（カードの追加ボタンなど） |
| `children` | `ReactNode` | `KanbanCard` |
| `classNames` | `Partial<Record<KanbanColumnPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `empty` | `ReactNode` | カードがないときの表示（既定は「カードがありません」） |
| `heading` | `string` | 列の見出し。名前（「見出し（n 件）」）にも使う |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## KanbanCard

`import { KanbanCard } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/kanban/

カンバンのカード。`KanbanColumn` の子。ロールは listitem。 ドラッグのほか、右上の移動ボタン（ポインター 1 本）と、フォーカスして Space / Enter・Alt + 矢印キーで動かせる。

| prop | 型 | 説明 |
| --- | --- | --- |
| `value`（必須） | `string` | カードを識別する値（ボードの中で一意）。`onCardMove` の `value` になる |
| `children` | `ReactNode` | カードの内容（見出し・説明・バッジなど） |
| `classNames` | `Partial<Record<KanbanCardPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `label` | `string` | 読み上げ・移動の通知に使うカードの名前。省略するとカードの文字 |
| `locked` | `boolean` | 移動できないカード（ドラッグ・移動ボタン・キーボードのどれでも動かせない） |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## PageHeader

`import { PageHeader } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/page-header/

ページの見出し領域。パンくず・見出し・説明・操作ボタンを並べる。 見出しはネイティブの `h1`〜`h6`（`level`、既定 1）で描画する。

| prop | 型 | 説明 |
| --- | --- | --- |
| `actions` | `ReactNode` | 右側の操作ボタン。元の actions スロット。渡したときだけ描画する |
| `breadcrumb` | `ReactNode` | パンくず（Breadcrumb）。元の breadcrumb スロット。渡したときだけ描画する |
| `children` | `ReactNode` | 見出しの下に置くもの（タブなど）。元の既定スロット |
| `classNames` | `Partial<Record<PageHeaderPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `description` | `ReactNode` | 説明（元の description 属性とスロット）。渡したときだけ描画する |
| `heading` | `ReactNode` | 見出し（元の heading 属性と title スロット） |
| `level` | `PageHeaderLevel` | 見出しのレベル（1〜6）。ページ全体の見出し階層に合わせる。既定は 1 |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Pagination

`import { Pagination } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/pagination/

ページネーション。ボタン(既定)またはリンク(`hrefTemplate` / `getHref`)で描画する。現在のページは `aria-current="page"`。ページ数は `totalPages`、または `total` と `pageSize` から求める。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<PaginationPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultPage` | `number` | 最初のページ（非制御）。既定は 1 |
| `getHref` | `(page: number) => string` | 指定するとリンクで描画する。ページ番号から href を作る（hrefTemplate より優先） |
| `hrefTemplate` | `string` | 指定するとリンクで描画する。`{page}` がページ番号に置き換わる（例: `?page={page}`） |
| `label` | `string` | nav の名前。省略すると「ページネーション」（辞書の pagination.label） |
| `onPageChange` | `(page: number, event: MouseEvent<HTMLElement>) => void` | ページが選ばれた。リンクのときも呼ばれる。`event.preventDefault()` すると移動しない（リンクの遷移も、非制御のときのページの更新も止まる） |
| `page` | `number` | 現在のページ（1 始まり。制御） |
| `pageSize` | `number` | 1 ページの件数。既定は 20 |
| `siblingCount` | `number` | 現在のページの前後に出す番号の数。既定は 1 |
| `size` | `"sm" \| "md" \| "lg"` | 大きさ。既定は md |
| `total` | `number` | 全件数。pageSize と組み合わせるとページ数と「N 件中 a〜b 件」の表示が決まる |
| `totalPages` | `number` | ページ数。省略すると total と pageSize から求める |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Popover

`import { Popover } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/popover/

ボタンの近くに開く、操作できる小さなパネル（ポップオーバー）。絞り込みの条件・その場での確認・ 表示の設定など、1 つの作業で完結する中身に使う。モーダルではない（背面も操作できる）。

| prop | 型 | 説明 |
| --- | --- | --- |
| `trigger`（必須） | `ReactElement` | パネルを開くボタン（Button など）。aria-haspopup="dialog" / aria-expanded / aria-controls が足される |
| `children` | `ReactNode` | パネルの中身 |
| `classNames` | `Partial<Record<PopoverPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultOpen` | `boolean` | 最初に開いているか（非制御） |
| `heading` | `ReactNode` | 見出し（パネルの上に表示し、パネルの名前にする。元の heading 属性と title スロット） |
| `hideCloseButton` | `boolean` | 見出しの横の閉じるボタンを出さない |
| `label` | `string` | パネルの名前（見出しを表示しないとき） |
| `onClose` | `(reason: PopoverCloseReason) => void` | 閉じたとき（理由つき。元の jimble-close） |
| `onOpenChange` | `(open: boolean) => void` | 開閉が変わったとき |
| `open` | `boolean` | 開いているか（制御） |
| `placement` | `"bottom-start" \| "bottom-end" \| "top-start" \| "top-end"` | パネルを開く位置。画面に収まらないときは反転する。既定は bottom-start |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Progress

`import { Progress } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/progress/

処理の進み具合を、横の棒で示す（ファイルの取り込み・一括の処理・設定の完了の度合い）。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<ProgressPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `label` | `string` | 名前（棒の上に表示し、progressbar の名前にもなる）。無いときは `aria-label` を付ける |
| `max` | `number` | 終わりの値。既定は 100（正の数でなければ 100） |
| `showValue` | `boolean` | 棒の上の右に割合（`45%`）を出す |
| `size` | `"sm" \| "md"` | 棒の太さ 4 / 8px。既定は md |
| `value` | `number \| null` | 進み具合（0〜max）。付けない（undefined / null）と不確定 |
| `variant` | `"success" \| "warning" \| "danger" \| "primary"` | 色。既定は primary |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## RadioGroup

`import { RadioGroup } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/radio-group/

ラジオのグループ。子の `Radio` はネイティブの `<input type="radio">` で、選ばれたものの `value` が `name` で送信される。 キーボード操作はネイティブのまま（Tab でグループに入り、矢印キーで移動と同時に選択、Space で選択）。

| prop | 型 | 説明 |
| --- | --- | --- |
| `appearance` | `"default" \| "segmented"` | 見た目。`segmented` は、ボタンを横につなげた見た目 |
| `children` | `ReactNode` | Radio を並べる |
| `classNames` | `Partial<Record<RadioGroupPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultValue` | `string` | 初期値（非制御）。フォームの reset でここに戻る |
| `disabled` | `boolean` | グループ全体を操作不可にする |
| `invalid` | `boolean` | エラー表示にする（Field の外で使うとき） |
| `name` | `string` | 送信名。省略すると自動で付ける（ネイティブのラジオのグループ分けに必要） |
| `onValueChange` | `(value: string) => void` | 選択が変わった |
| `orientation` | `"horizontal" \| "vertical"` | 並べる向き。既定は vertical（segmented では効かず、常に横） |
| `required` | `boolean` | 必須。未選択だと「いずれかを選択してください」 |
| `size` | `"sm" \| "md" \| "lg"` | 大きさ。既定は md |
| `value` | `string` | 選ばれているラジオの value（制御）。未選択は空文字。onValueChange と一緒に使う |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Radio

`import { Radio } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/radio-group/

ラジオ。`RadioGroup` の中で使う。ネイティブの `<input type="radio">` で、送信名・選択状態・必須はグループから受ける。 `ref` と、残りの props はネイティブの input に渡す。`className` は root の label に足す。

| prop | 型 | 説明 |
| --- | --- | --- |
| `value`（必須） | `string` | このラジオが選ばれたときにグループが持つ値 |
| `children` | `ReactNode` | ラベル |
| `classNames` | `Partial<Record<RadioPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり。segmented では indicator は無い） |
| `disabled` | `boolean` | このラジオだけ操作不可にする |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Select

`import { Select } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/select/

セレクト（WAI-ARIA の collapsible dropdown listbox パターン）。選択肢は `Option` で書く。 ボタンの下に Popover API（popover="auto"）の一覧を出し、位置は CSS Anchor Positioning で決める。 開くとフォーカスは選択肢へ移る（ロービング tabindex）。Tab は選択を変えずに同期的に閉じ、ボタンの次へ進む。

| prop | 型 | 説明 |
| --- | --- | --- |
| `children` | `ReactNode` | 選択肢（Option）。直接の子（Fragment・配列は可）だけを選択肢として扱う |
| `classNames` | `Partial<Record<SelectPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultOpen` | `boolean` | 最初に開いているか（非制御） |
| `defaultValue` | `string` | 最初に選ばれている値（非制御）。フォームの reset でもこの値に戻る。既定は空文字（未選択） |
| `form` | `string` | 属するフォームの id（ネイティブの form 属性） |
| `invalid` | `boolean` | エラー表示にする（Field の中では自動） |
| `name` | `string` | 送信するときの名前。未選択なら送信されない |
| `onOpenChange` | `(open: boolean) => void` | 一覧の開閉が変わったとき |
| `onValueChange` | `(value: string) => void` | 選択が変わったとき（値そのもの） |
| `open` | `boolean` | 一覧を開いているか（制御） |
| `options` | `readonly SelectOptionData[]` | 選択肢をデータで渡す（children の Option の後に並ぶ） |
| `placeholder` | `string` | 未選択のときの案内。既定は辞書の select.placeholder（「選択してください」） |
| `required` | `boolean` | 必須。未選択だと送信できない（Field の中では Field の required も効く） |
| `size` | `"sm" \| "md" \| "lg"` | 高さ 32 / 36 / 40px。既定は md |
| `value` | `string` | 選ばれている値（制御）。未選択は空文字 |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Option

`import { Option } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/select/

セレクトの選択肢（元の jimble-option）。`Select` の直接の子（Fragment・配列は可）として使う。 ロールは option、選択状態は aria-selected と `data-selected`。

| prop | 型 | 説明 |
| --- | --- | --- |
| `children` | `ReactNode` | 表示する内容 |
| `disabled` | `boolean` | 選べない選択肢。キーボード移動でも飛ばす |
| `value` | `string` | 送信される値。省略すると表示している文字（children が文字列のとき）が値になる |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## SidebarNav

`import { SidebarNav } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/sidebar-nav/

サイドバーのナビゲーション。`NavItem`（リンク・ボタン）と `NavGroup`（折りたたみ）を並べる。 `nav` ランドマークで、名前は `label`（既定「メインメニュー」）。 `compact` にすると、項目をアイコンだけの細い表示にする（項目名は読み上げに残る）。 `AppShell` の `sidebar` に置くと、サイドバーの細い表示に合わせて自動で切り替わる。 矢印キーの操作は持たない（元と同じく Tab で順に移動する）。

| prop | 型 | 説明 |
| --- | --- | --- |
| `children` | `ReactNode` | NavItem / NavGroup |
| `classNames` | `Partial<Record<SidebarNavPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `compact` | `boolean` | 項目をアイコンだけで表示する（項目名は読み上げに残る。アイコンのない項目は頭文字を出す）。 未指定なら、AppShell の細い表示に従う |
| `label` | `string` | ランドマークの名前。既定は辞書の「メインメニュー」（nav.label）。2 つ以上置くときは変える |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## NavGroup

`import { NavGroup } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/sidebar-nav/

折りたためる項目のまとまり（disclosure パターン）。見出しのボタンで開閉する（aria-expanded / aria-controls）。 中に現在のページ（`current` の NavItem）があると、最初から開く（非制御で defaultOpen が無いとき）。

| prop | 型 | 説明 |
| --- | --- | --- |
| `label`（必須） | `string` | 見出しの文字（必須） |
| `children` | `ReactNode` | NavItem |
| `classNames` | `Partial<Record<NavGroupPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり）。`className` は一覧の項目（li）に付く |
| `defaultOpen` | `boolean` | 最初に開いているか（非制御）。未指定なら、中に現在のページ（current の項目）があるときだけ開く |
| `icon` | `ReactNode` | 見出しの前のアイコン。細い表示では、アイコンの有無で見せ方が変わる |
| `onOpenChange` | `(open: boolean) => void` | 見出しのボタンで開閉したとき（元の jimble-open / jimble-close） |
| `open` | `boolean` | 開いているか（制御）。onOpenChange と組で使う |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## NavItem

`import { NavItem } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/sidebar-nav/

ナビゲーションの項目（`SidebarNav` / `NavGroup` の中に置く）。`href` があればリンク、無ければボタン。 現在のページは `current`（`aria-current="page"`）。

| prop | 型 | 説明 |
| --- | --- | --- |
| `badge` | `ReactNode` | 後ろに置くバッジ（件数など）。細い表示では見えなくなる（読み上げには残る） |
| `children` | `ReactNode` | 項目の文字 |
| `classNames` | `Partial<Record<NavItemPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり）。`className` はリンク・ボタンに付く |
| `current` | `boolean` | 現在のページ（`aria-current="page"`）。どれが今かは、アプリが決める |
| `href` | `string` | 行き先。指定するとリンク（`<a>`）、無ければボタン（`<button type="button">`）になる |
| `icon` | `ReactNode` | 前に置くアイコン（`<Icon icon={home} />` など）。細い表示でも意味が伝わるよう、付けることを勧める |
| `onClick` | `MouseEventHandler<HTMLElement>` | クリック。ボタンの項目の動作や、リンクの遷移の前の処理に使う |
| `ref` | `Ref<HTMLElement>` | リンク・ボタンへの ref |
| `render` | `(props: NavItemLinkProps) => ReactNode` | リンクの描き方を差し替える（ルーター連携用）。受け取った属性を、自分のリンクの部品に広げて返す。 例: `render={(props) => <Link {...props} to="/orders" />}` |
| `target` | `string` | リンクの target。`_blank` なら rel="noopener" を付ける |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Skeleton

`import { Skeleton } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/skeleton/

読み込み中に、あとから出る内容と同じ形の、仮の面を出す（表の行・カード・文章）。 内容が出たときに、画面がずれないようにするために使う。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<SkeletonPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `lines` | `number` | 行の数（`text` のとき。1〜20）。2 行以上なら最後の行は短い |
| `variant` | `"circle" \| "rect" \| "text"` | 形: `text`（文字の行。既定）・`rect`（四角）・`circle`（丸） |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Spinner

`import { Spinner } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/spinner/

読み込み中を示すスピナー。既定では「読み込み中」を `role="status"` で伝える。 すぐ隣に「読み込み中…」などの文字があるときは、`decorative` で読み上げから外す。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<SpinnerPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `decorative` | `boolean` | 読み上げから外す（隣に同じ意味の文字があるとき） |
| `label` | `string` | 読み上げる文字。未指定なら「読み込み中」（辞書で変更できる） |
| `size` | `"sm" \| "md" \| "lg"` | 大きさ: 1 / 1.5 / 2.5rem。既定は md |
| `variant` | `"primary" \| "current"` | 色。`current`（文字色。既定）または `primary` |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Stack

`import { Stack } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/stack/

子の要素を、同じ間隔で縦（または横）に並べる。フォームの項目、ボタンの並び、カードの中身など、 余白をそろえたいところに使う。

| prop | 型 | 説明 |
| --- | --- | --- |
| `align` | `"center" \| "end" \| "start" \| "stretch" \| "baseline"` | 並べる向きと直角の方向のそろえ方。省略すると stretch（縦なら幅いっぱい） |
| `direction` | `"horizontal" \| "vertical"` | 並べる向き。既定は vertical |
| `gap` | `number` | 間隔。余白の基準（--jimble-spacing、既定 4px）の何倍か（0 以上。小数も可）。既定は 4（16px） |
| `justify` | `"center" \| "end" \| "start" \| "between"` | 並べる向きのそろえ方。between は両端にそろえて、間を均等に空ける。既定は start |
| `wrap` | `boolean` | 収まらないときに折り返す（横のとき） |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Stepper

`import { Stepper } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/stepper/

段階を踏む入力（予約の登録など）の、今の位置と進み具合を見せる。直下に `Step` を並べる。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<StepperPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `label` | `string` | nav の名前。省略すると「進行状況」（辞書） |
| `navigable` | `boolean` | 済の段階を押して選べるようにする（`onStepChange`） |
| `onStepChange` | `(value: string) => void` | 済の段階が選ばれた（navigable のとき）。引数はその段階の value。`value` を変えるのはアプリ |
| `orientation` | `"horizontal" \| "vertical"` | 並べる向き。既定は horizontal（幅が約 32rem より狭いと縦になる） |
| `size` | `"sm" \| "md"` | 大きさ。既定は md |
| `value` | `string` | 今の段階の `Step` の `value`。空のときは先頭が現在。どれにも合わないと、すべて未 |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Step

`import { Step } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/stepper/

ステッパーの 1 段階。`children` が段階の名前、`description` が補足。 状態（済・現在・未）と番号は、親の `Stepper` が決める。`Stepper` の直下に置くこと。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<StepPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `description` | `ReactNode` | 補足（選んだ値の要約など）。元の description スロット |
| `disabled` | `boolean` | 選べない（`navigable` のとき）。表示は変わらない |
| `error` | `boolean` | この段階に誤りがある（警告のアイコンと色で示す） |
| `value` | `string` | この段階の値（親の `value` と照らす）。省略すると、並び順の番号（"1"、"2"…） |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Switch

`import { Switch } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/switch/

オン/オフのスイッチ。ネイティブの `<input type="checkbox" role="switch">` を使い、オン時のみ `value`（既定 "on"）を送信する。 `ref` と、残りの props はネイティブの input に渡す。`className` は root の label に足す。

| prop | 型 | 説明 |
| --- | --- | --- |
| `checked` | `boolean` | オン/オフ（制御）。onChange と一緒に使う |
| `children` | `ReactNode` | ラベル（状態ではなく設定の名前）。無いときは aria-label で名前を付ける |
| `classNames` | `Partial<Record<SwitchPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultChecked` | `boolean` | 初期のオン/オフ（非制御）。フォームの reset でここに戻る |
| `invalid` | `boolean` | エラー表示にする（Field の外で使うとき） |
| `onChange` | `(checked: boolean, event: ChangeEvent<HTMLInputElement>) => void` | 状態が変わった。第 1 引数は新しい状態 |
| `size` | `"sm" \| "md" \| "lg"` | 大きさ。既定は md |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Table

`import { Table } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/table/

データテーブル。`columns`（列の定義）と `rows`（行のデータ）から、ネイティブの `<table>` を描く。

| prop | 型 | 説明 |
| --- | --- | --- |
| `columns`（必須） | `readonly TableColumn<T>[]` | 列の定義 |
| `rows`（必須） | `readonly T[]` | 行のデータ（並べ替え・絞り込みは利用者が行い、結果の配列を渡す） |
| `classNames` | `Partial<Record<TablePart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultSelectedKeys` | `string[]` | 最初に選ぶ行のキー（非制御） |
| `defaultSort` | `TableSort \| null` | 最初の並べ替えの状態（非制御） |
| `empty` | `ReactNode` | 行が 0 件のときの表示（既定は「データがありません」） |
| `label` | `string` | 表の名前（`<caption>`。見た目には出さない） |
| `loading` | `boolean` | 読み込み中。表を薄くして、aria-busy と「読み込み中」の読み上げを付ける |
| `noEmpty` | `boolean` | 行が 0 件のときの表示を出さない |
| `onSelectionChange` | `(keys: string[], rows: T[]) => void` | 利用者の操作で選択が変わった（キーと、選ばれている行のデータ） |
| `onSortChange` | `(sort: TableSort) => void` | 並べ替え可能な見出しが押された（次の状態）。行の並べ替えは利用者が行う |
| `rowHeight` | `number` | virtual のときの 1 行の高さ(px)。すべての行で同じ（既定 40） |
| `rowKey` | `string \| ((row: T, index: number) => string)` | 行を見分けるキー（選択の keys になる）。プロパティ名か関数。既定は `id`（無ければ行の番号） |
| `rowLabel` | `(row: T, index: number) => string` | チェックボックスの名前に使う行の名前。省略すると行見出しの列（無ければ最初の列）の値 |
| `selectable` | `boolean` | 行頭にチェックボックスを出して、行を選べるようにする |
| `selectedKeys` | `string[]` | 選ばれている行のキー（制御） |
| `sort` | `TableSort \| null` | 並べ替えの状態（制御。null で並べ替えなし） |
| `stickyHeader` | `boolean` | 縦にスクロールしても見出しを上に固定する（`--jimble-table-max-height` と組み合わせる） |
| `striped` | `boolean` | 1 行おきに背景を付ける |
| `virtual` | `boolean` | 見えている行とその前後だけを描く（数千行以上のとき）。表の高さは `--jimble-table-max-height`（既定 24rem） |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Tabs

`import { Tabs } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/tabs/

タブ（WAI-ARIA の tabs パターン）。`Tab` と `TabPanel` を同じ `value` で対応させる。

| prop | 型 | 説明 |
| --- | --- | --- |
| `activation` | `"auto" \| "manual"` | auto: 矢印キーで移動すると切り替わる（既定） / manual: Enter・Space で切り替える |
| `children` | `ReactNode` | `TabList` と `TabPanel` |
| `defaultValue` | `string` | 最初に選ぶタブの value（非制御） |
| `label` | `string` | タブ全体の名前（tablist の aria-label） |
| `onValueChange` | `(value: string) => void` | 利用者の操作で選択が変わった（元の jimble-tab-change） |
| `orientation` | `"horizontal" \| "vertical"` | 並びの向き。vertical では上下の矢印キーで移動する |
| `value` | `string` | 選択中のタブの value（制御）。省略・不正な値なら最初の有効なタブ |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## TabList

`import { TabList } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/tabs/

タブを並べる領域（role="tablist"）。名前は Tabs の `label`（`aria-label` で上書きできる）

部品自身の props はない。

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Tab

`import { Tab } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/tabs/

タブ 1 つ（role="tab" のボタン）。`TabList` の中に置く

| prop | 型 | 説明 |
| --- | --- | --- |
| `value`（必須） | `string` | 対応する TabPanel の value（必須） |
| `children` | `ReactNode` | タブの文字 |
| `disabled` | `boolean` | 選べない（矢印キーでも飛ばす）。フォーカスの順からも外れる |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## TabPanel

`import { TabPanel } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/tabs/

タブのパネル（role="tabpanel"）。選ばれていないパネルは hidden。中身は描画したまま残す

| prop | 型 | 説明 |
| --- | --- | --- |
| `value`（必須） | `string` | 対応する Tab の value（必須） |
| `children` | `ReactNode` | パネルの中身 |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Tag

`import { Tag } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/tag/

もの・条件に付ける、外せる名札（絞り込みの条件・付けたラベル・選んだ宛先）。状態を示すなら `Badge`。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<TagPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `onRemove` | `(value: string) => void` | ×・Delete・Backspace で外すとき（元の jimble-remove）。引数は `value`（無ければラベルの文字）。 タグは自分では消えない。親が一覧から外すと消え、そのときフォーカスが隣のタグへ移る。 外させたくない（サーバーが断ったなど）ときは、一覧に残せばよい。 |
| `removable` | `boolean` | ×のボタンを出す |
| `size` | `"sm" \| "md"` | 大きさ。sm 20px・md 24px。既定は md |
| `value` | `string` | `onRemove` に渡す値（無ければラベルの文字） |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## TagGroup

`import { TagGroup } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/tag/

タグを折り返して並べる。最後のタグを外したときは、フォーカスがここに移る。

| prop | 型 | 説明 |
| --- | --- | --- |
| `classNames` | `Partial<Record<TagGroupPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `label` | `string` | 群の名前（例: 絞り込みの条件）。付けると `role="group"` の名前になる |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Textarea

`import { Textarea } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/textarea/

複数行のテキスト入力。ネイティブの `<textarea>` を枠で包んだもの。Enter は改行（フォームは送信しない）。

| prop | 型 | 説明 |
| --- | --- | --- |
| `autosize` | `boolean` | 入力に合わせて高さを自動で伸ばす |
| `classNames` | `Partial<Record<TextareaPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `invalid` | `boolean` | エラー表示にする（Field の中では自動で決まる） |
| `onValueChange` | `(value: string, event: ChangeEvent<HTMLTextAreaElement>) => void` | 値が変わったときに、値そのものを受け取る（ネイティブの onChange と同時に呼ばれる） |
| `rows` | `number` | 表示する行数（autosize のときは最小の行数）。既定は 3 |
| `size` | `"sm" \| "md" \| "lg"` | 左右の余白と文字の大きさ。既定は md |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Toaster

`import { Toaster } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/toast/

通知（`toast()`）の置き場。アプリに 1 つだけ置く。`document.body` へポータルで描画する。

| prop | 型 | 説明 |
| --- | --- | --- |
| `className` | `string` | 領域（data-part="base"）に足すクラス |
| `classNames` | `Classes` | 内部の要素に足すクラス（元の ::part() の代わり。toast 以降は通知 1 件ごとの要素） |
| `placement` | `"top" \| "bottom" \| "bottom-start" \| "bottom-end" \| "top-start" \| "top-end"` | 表示する位置。既定は右下（bottom-end） |

## Tooltip

`import { Tooltip } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/tooltip/

囲んだ要素にマウスを重ねる、またはフォーカスすると、短い補足説明を出すツールチップ。

| prop | 型 | 説明 |
| --- | --- | --- |
| `children`（必須） | `ReactElement<{ 'aria-describedby'?: string }>` | ツールチップを出す対象。キーボードでフォーカスできる要素（ボタン・リンクなど）を 1 つ |
| `text`（必須） | `string` | 表示する文字。改行は `multiline` のときだけ効く |
| `classNames` | `Partial<Record<TooltipPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり） |
| `defaultOpen` | `boolean` | 最初に表示するか（非制御）。既定は false |
| `delay` | `number` | ポインターを重ねてから表示するまでの待ち時間（ミリ秒）。フォーカスでは待たない。既定 300 |
| `disabled` | `boolean` | ツールチップを出さない |
| `multiline` | `boolean` | 折り返しと改行を許可する（最大の幅 20rem）。付けなければ 1 行 |
| `onOpenChange` | `(open: boolean) => void` | 表示・非表示が変わった（元の jimble-open / jimble-close） |
| `open` | `boolean` | 表示中か（制御） |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | 出る位置: `top`（既定）・`bottom`・`left`・`right`。画面に収まらないときは反対側に出る |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## Tree

`import { Tree } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/tree/

開閉できる階層の一覧（WAI-ARIA の Tree View パターン）。商品カテゴリ・部署・フォルダなど、 データの階層を見て選ぶのに使う（ページの移動には SidebarNav の NavGroup）。項目は `TreeItem` を入れ子で書く。

| prop | 型 | 説明 |
| --- | --- | --- |
| `checkedValues` | `"all" \| "leaves"` | multiple の値に入れる項目。all（既定。付いている項目すべて）・leaves（子の無い項目だけ） |
| `children` | `ReactNode` | 項目（TreeItem）。直接の子（Fragment・配列は可）だけを項目として扱う |
| `classNames` | `Partial<Record<TreePart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり）。項目の部分はすべての項目に付く |
| `defaultExpanded` | `readonly string[]` | 最初に開いている項目の値（非制御）。省略すると、TreeItem の defaultExpanded が付いた項目 |
| `defaultValue` | `readonly string[]` | 最初の値（非制御）。フォームの reset でもこの値に戻る |
| `disabled` | `boolean` | 木全体を無効にする |
| `expanded` | `readonly string[]` | 開いている項目の値（制御） |
| `form` | `string` | 属するフォームの id（ネイティブの form 属性） |
| `guides` | `boolean` | 階層の線を描く |
| `invalid` | `boolean` | エラー表示にする（Field の中では自動） |
| `name` | `string` | 送信するときの名前。値を 1 件ずつ同じ名前で送る |
| `onCollapse` | `(value: string) => void` | 項目を閉じたとき（元の jimble-collapse） |
| `onExpand` | `(value: string) => void` | 項目を開いたとき（元の jimble-expand）。lazy の項目なら、ここで子を読み込む |
| `onExpandedChange` | `(expanded: string[]) => void` | 開閉が変わったとき（開いている項目の値の配列） |
| `onValueChange` | `(values: string[]) => void` | 選択が変わったとき（元の jimble-selection-change。新しい値の配列） |
| `required` | `boolean` | 必須（1 つ以上）。Field の中では Field の required も効く |
| `selection` | `"multiple" \| "none" \| "single"` | 選び方。none（既定。開閉だけ）・single（1 つ）・multiple（チェックボックスで付け外し。親子が連動する） |
| `value` | `readonly string[]` | 選ばれている・付いている値（制御）。multiple で checkedValues="leaves" なら子の無い項目だけ |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
## TreeItem

`import { TreeItem } from '@hidemikimura/jimble-ui-react'` — https://hidemikimura.github.io/jimble-ui-react/components/tree/

木の項目（元の jimble-tree-item）。`Tree` の中に置き、子の項目はそのまま中に入れ子で書く。 開閉・選択・キー操作は、親の `Tree` が管理する。状態は data 属性で CSS から選べる: `data-expanded` / `data-selected`（single）/ `data-checked` / `data-mixed`（multiple）/ `data-disabled`。

| prop | 型 | 説明 |
| --- | --- | --- |
| `label`（必須） | `string` | 名前（表示する文字。読み上げの名前・先頭文字検索にも使う） |
| `children` | `ReactNode` | 子の項目（TreeItem）。直接の子（Fragment・配列は可）だけを項目として扱う |
| `classNames` | `Partial<Record<TreeItemPart, string>>` | 内部の要素に足すクラス（元の ::part() の代わり）。`className` は項目（li）に付く |
| `defaultExpanded` | `boolean` | 最初に開いている（Tree が非制御で defaultExpanded を渡さないとき） |
| `disabled` | `boolean` | 選べない（開閉と移動はできる） |
| `end` | `ReactNode` | 行の右の補足（件数のバッジなど。元の end スロット） |
| `icon` | `ReactNode` | 名前の前のアイコン（元の icon スロット） |
| `lazy` | `boolean` | 子をまだ読み込んでいない（開く印を出す）。開くと Tree の onExpand が呼ばれ、子が足されるまで読み込み中になる |
| `value` | `string` | 値（選択・送信に使う）。無ければ label |

表にない props（`id`・`aria-*`・イベントなど）は、ネイティブの要素に渡る。
