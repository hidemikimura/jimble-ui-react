---
name: jimble-ui-react
description: jimble-ui-react（`@hidemikimura/jimble-ui-react` の React 部品。`<Button>`・`<Field>`・`<Table>`・`<Dialog>`・`<AppShell>` など）で管理画面の画面を書く・直すときに使う。部品の選び方、props・コールバックの書き方、フォームのラベル付けと検証・送信、表・ダイアログ・メニュー・通知・AppShell の組み立て、見た目のカスタマイズ（CSS 変数 → classNames → data 属性）、アクセシビリティ上の注意を含む。
---

<!-- 生成物: scripts/gen-skill.ts が作る。直接編集しない。 -->

# jimble-ui-react の使い方

`@hidemikimura/jimble-ui-react` は、管理画面向けの React 19 の部品です（Web Components 版 jimble-ui の React 版）。ビルド済みの CSS を同梱していて、利用者に Tailwind は不要です。UI の文言は日本語が既定です。

- ドキュメントとすべての例: <https://hidemikimura.github.io/jimble-ui-react/>（部品のページは `https://hidemikimura.github.io/jimble-ui-react/components/<ページ>/`。下の早見に、部品ごとのページ名を書いた）
- **全部品の props の一覧（型と説明）: `references/api.md`**。下の「コンポーネント早見」はその要約。**ここに無い prop を推測で書かない。** TypeScript の型（`node_modules/@hidemikimura/jimble-ui-react/dist/types/`）でも確かめられる。
- **余白は `Stack`（縦・横）と `Grid`（格子）でそろえる**: `gap` は 4px の何倍か（2 = ボタンの並び、4 = フォームの項目・カードの間、6 = まとまりの間）。`style={{ display: 'flex', gap: 12 }}` のような値を場所ごとに書かない。`<Grid minColumnWidth="12rem">` で、幅に合わせて列の数が変わる。

## 読み込み

```tsx
// アプリの入口で 1 回だけ（部品の CSS。ページ全体のリセットはしない）
import '@hidemikimura/jimble-ui-react/styles.css'
import { Button, Field, Input, Toaster, toast } from '@hidemikimura/jimble-ui-react'
import { check, trash } from '@hidemikimura/jimble-ui-react/icons' // アイコンは使う分だけ
import { CodeEditor } from '@hidemikimura/jimble-ui-react/code-editor' // CodeMirror を使うので別の入口
```

`toast()` を使うなら、アプリに `<Toaster />` を 1 つだけ置く（置かないと通知が出ない）。

## 共通の規約

- **値は制御と非制御の両方**: `value` + `onValueChange`（制御）か `defaultValue`（非制御）。チェック系（`Checkbox`・`Switch`）は `checked` / `defaultChecked` + `onChange(checked, event)`。開閉は `open` / `defaultOpen` + `onOpenChange`。コールバックの第 1 引数は**値そのもの**（イベントではない）。制御にしたら、コールバックで state を更新しないと値は変わらない。
- **名前付きの差し込み口**は `ReactNode` の prop（`prefix`・`suffix`・`footer`・`actions`・`icon`・`trigger` など）。既定の中身は `children`。
- `ref` は普通の prop（React 19）。多くはネイティブの要素（`<button>`・`<input>` など）を指す。
- `size` は `sm` / `md` / `lg`（既定 `md`）。`variant` は部品ごとに決まった値（早見を見る）。
- 表にない props（`id`・`aria-*`・`onClick` など）は、ネイティブの要素に渡る。
- 部品の root には `data-jimble="<名前>"`、内部の要素には `data-part="<名前>"`、状態は root の `data-*` 属性（`data-open`・`data-invalid`・`data-loading` など）。

## コンポーネント早見

### 枠組み

- **`AppShell`** — 管理画面の枠組み: 上部のヘッダー、左のサイドバー、本文。（ページ: `app-shell`）
  - props: `banner`, `defaultSidebarCollapsed`, `defaultSidebarOpen`, `header`, `onSidebarOpenChange()`, `onSidebarToggle()`, `sidebar`, `sidebarCollapsed`, `sidebarCollapsible`, `sidebarOpen`
- **`Breadcrumb`** — パンくずリスト。（ページ: `breadcrumb`）
  - props: `label`, `renderLink`
- **`BreadcrumbItem`** — パンくずの 1 項目。（ページ: `breadcrumb`）
  - props: `current`, `href`, `renderLink`
- **`Grid`** — 子の要素を、同じ間隔の格子に並べる。（ページ: `grid`）
  - props: `columns`, `gap`, `minColumnWidth`
- **`PageHeader`** — ページの見出し領域。（ページ: `page-header`）
  - props: `actions`, `breadcrumb`, `description`, `heading`, `level`
- **`SidebarNav`** — サイドバーのナビゲーション。（ページ: `sidebar-nav`）
  - props: `compact`, `label`
- **`NavGroup`** — 折りたためる項目のまとまり（disclosure パターン）。（ページ: `sidebar-nav`）
  - 必須: `label`
  - props: `defaultOpen`, `icon`, `onOpenChange()`, `open`
- **`NavItem`** — ナビゲーションの項目（`SidebarNav` / `NavGroup` の中に置く）。（ページ: `sidebar-nav`）
  - props: `badge`, `current`, `href`, `icon`, `onClick`, `ref`, `render()`, `target`
- **`Stack`** — 子の要素を、同じ間隔で縦（または横）に並べる。（ページ: `stack`）
  - props: `align='center'|'end'|'start'|'stretch'|'baseline'`, `direction='horizontal'|'vertical'`, `gap`, `justify='center'|'end'|'start'|'between'`, `wrap`
- **`Tabs`** — タブ（WAI-ARIA の tabs パターン）。（ページ: `tabs`）
  - props: `activation='auto'|'manual'`, `defaultValue`, `label`, `onValueChange()`, `orientation='horizontal'|'vertical'`, `value`
- **`TabList`** — タブを並べる領域（role="tablist"）。（ページ: `tabs`）
- **`Tab`** — タブ 1 つ（role="tab" のボタン）。（ページ: `tabs`）
  - 必須: `value`
  - props: `disabled`
- **`TabPanel`** — タブのパネル（role="tabpanel"）。（ページ: `tabs`）
  - 必須: `value`

### 表示

- **`Alert`** — ページ内の通知。（ページ: `alert`）
  - props: `actions`, `defaultOpen`, `dismissible`, `icon`, `onDismiss()`, `open`, `title`, `variant='info'|'success'|'warning'|'danger'`
- **`Avatar`** — 人（担当者・作成者・ユーザー）を、画像か頭文字の小さな丸で示す。（ページ: `avatar`）
  - props: `decorative`, `name`, `shape='circle'|'square'`, `size='sm'|'md'|'lg'`, `src`
- **`AvatarGroup`** — アバターを重ねて並べる。（ページ: `avatar`）
  - props: `label`, `max`
- **`Badge`** — 状態やカテゴリを示す小さなラベル。（ページ: `badge`）
  - props: `dot`, `prefix`, `size='sm'|'md'`, `variant='info'|'success'|'warning'|'danger'|'neutral'|'primary'`
- **`Banner`** — 画面のいちばん上に、幅いっぱいで出す知らせ（保守の予定・契約の期限切れ・障害など、アプリ全体に関わること）。（ページ: `banner`）
  - props: `actions`, `defaultOpen`, `dismissible`, `icon`, `onDismiss()`, `open`, `variant='info'|'warning'|'danger'`
- **`Card`** — 関連する情報をまとめる面。（ページ: `card`）
  - props: `footer`, `header`, `stickyFooter`, `stickyHeader`
- **`DescriptionList`** — 項目名と値の一覧（詳細画面など）。（ページ: `description-list`）
  - props: `layout='horizontal'|'vertical'`
- **`DescriptionItem`** — 一覧の 1 項目。（ページ: `description-list`）
  - props: `label`
- **`EmptyState`** — 表示するものがないことを伝え、次の一歩を示す（空の一覧・検索の結果なし・まだ作っていない）。（ページ: `empty-state`）
  - props: `actions`, `description`, `heading`, `icon`, `level`
- **`Icon`** — アイコン。（ページ: `icon`）
  - 必須: `icon`
  - props: `label`, `size='sm'|'md'|'lg'|'xl'`
- **`Kanban`** — カンバンボード。（ページ: `kanban`）
  - props: `label`, `onCardMove()`, `readonly`
- **`KanbanColumn`** — カンバンの列。（ページ: `kanban`）
  - 必須: `value`
  - props: `actions`, `empty`, `heading`
- **`KanbanCard`** — カンバンのカード。（ページ: `kanban`）
  - 必須: `value`
  - props: `label`, `locked`
- **`Pagination`** — ページネーション。（ページ: `pagination`）
  - props: `defaultPage`, `getHref()`, `hrefTemplate`, `label`, `onPageChange()`, `page`, `pageSize`, `siblingCount`, `size='sm'|'md'|'lg'`, `total`, `totalPages`
- **`Progress`** — 処理の進み具合を、横の棒で示す（ファイルの取り込み・一括の処理・設定の完了の度合い）。（ページ: `progress`）
  - props: `label`, `max`, `showValue`, `size='sm'|'md'`, `value`, `variant='success'|'warning'|'danger'|'primary'`
- **`Skeleton`** — 読み込み中に、あとから出る内容と同じ形の、仮の面を出す（表の行・カード・文章）。（ページ: `skeleton`）
  - props: `lines`, `variant='circle'|'rect'|'text'`
- **`Spinner`** — 読み込み中を示すスピナー。（ページ: `spinner`）
  - props: `decorative`, `label`, `size='sm'|'md'|'lg'`, `variant='primary'|'current'`
- **`Stepper`** — 段階を踏む入力（予約の登録など）の、今の位置と進み具合を見せる。（ページ: `stepper`）
  - props: `label`, `navigable`, `onStepChange()`, `orientation='horizontal'|'vertical'`, `size='sm'|'md'`, `value`
- **`Step`** — ステッパーの 1 段階。（ページ: `stepper`）
  - props: `description`, `disabled`, `error`, `value`
- **`Table`** — データテーブル。（ページ: `table`）
  - 必須: `columns`, `rows`
  - props: `defaultSelectedKeys`, `defaultSort`, `empty`, `label`, `loading`, `noEmpty`, `onSelectionChange()`, `onSortChange()`, `rowHeight`, `rowKey`, `rowLabel()`, `selectable`, `selectedKeys`, `sort`, `stickyHeader`, `striped`, `virtual`
- **`Tag`** — もの・条件に付ける、外せる名札（絞り込みの条件・付けたラベル・選んだ宛先）。（ページ: `tag`）
  - props: `onRemove()`, `removable`, `size='sm'|'md'`, `value`
- **`TagGroup`** — タグを折り返して並べる。（ページ: `tag`）
  - props: `label`
- **`Tree`** — 開閉できる階層の一覧（WAI-ARIA の Tree View パターン）。（ページ: `tree`）
  - props: `checkedValues='all'|'leaves'`, `defaultExpanded`, `defaultValue`, `disabled`, `expanded`, `form`, `guides`, `invalid`, `name`, `onCollapse()`, `onExpand()`, `onExpandedChange()`, `onValueChange()`, `required`, `selection='multiple'|'none'|'single'`, `value`
- **`TreeItem`** — 木の項目（元の jimble-tree-item）。（ページ: `tree`）
  - 必須: `label`
  - props: `defaultExpanded`, `disabled`, `end`, `icon`, `lazy`, `value`

### 入力

- **`Button`** — ボタン。（ページ: `button`）
  - props: `block`, `disabled`, `href`, `iconOnly`, `loading`, `prefix`, `size='sm'|'md'|'lg'`, `suffix`, `type='button'|'submit'|'reset'`, `variant='danger'|'primary'|'secondary'|'ghost'`
- **`Checkbox`** — チェックボックス。（ページ: `checkbox`）
  - props: `checked`, `defaultChecked`, `indeterminate`, `invalid`, `onChange()`, `size='sm'|'md'|'lg'`
- **`CodeEditor`**（別の入口 `/code-editor`） — コード・テンプレートの編集欄（CodeMirror 6）。（ページ: `code-editor`）
  - props: `defaultValue`, `disabled`, `form`, `invalid`, `language='html'|'text'|'json'`, `lineNumbers`, `name`, `onCommit()`, `onValueChange()`, `placeholder`, `readOnly`, `ref`, `required`, `rows`, `size='sm'|'md'|'lg'`, `value`, `variablePrefix`, `variables`, `variableSuffix`
- **`ColorInput`** — 色の入力。（ページ: `color-input`）
  - props: `alpha`, `defaultOpen`, `defaultValue`, `form`, `invalid`, `name`, `onOpenChange()`, `onValueChange()`, `onValueCommit()`, `open`, `presets`, `size='sm'|'md'|'lg'`, `value`
- **`Combobox`** — 絞り込みできるセレクト（WAI-ARIA の combobox・list autocomplete パターン）。（ページ: `combobox`）
  - props: `clearable`, `creatable`, `create`, `defaultOpen`, `defaultValue`, `filter`, `form`, `invalid`, `items`, `load`, `loadDelay`, `loadMinLength`, `match='contains'|'starts-with'`, `maxItems`, `multiple`, `name`, `onCreate()`, `onLoadError()`, `onOpenChange()`, `onReorder()`, `onSearch()`, `onValueChange()`, `open`, `reorderable`, `required`, `searchGroup`, `size='sm'|'md'|'lg'`, `value`
- **`ComboboxOption`** — コンボボックスの選択肢（元の `jimble-option` の keywords / group 付き）。（ページ: `combobox`）
  - props: `disabled`, `group`, `keywords`, `value`
- **`DateInput`** — 日付・日時・期間の入力。（ページ: `date-input`）
  - props: `defaultOpen`, `defaultValue`, `firstDayOfWeek`, `form`, `invalid`, `max`, `min`, `minuteStep`, `months`, `name`, `onOpenChange()`, `onValueChange()`, `onValueCommit()`, `open`, `pickerOnly`, `range`, `size='sm'|'md'|'lg'`, `time`, `value`
- **`DualListbox`** — 左右に分かれた選択（デュアルリストボックス・トランスファーリスト）。（ページ: `dual-listbox`）
  - props: `availableLabel`, `defaultValue`, `disabled`, `form`, `invalid`, `match='contains'|'starts-with'`, `maxItems`, `moveAll`, `name`, `onReorder()`, `onValueChange()`, `options`, `reorderable`, `required`, `searchGroup`, `selectedLabel`, `size='sm'|'md'|'lg'`, `value`
- **`Field`** — ラベル・ヒント・エラーを付けるための入れ物。（ページ: `field`）
  - props: `error`, `hint`, `label`, `required`, `validate`
- **`FileInput`** — ファイルの添付。（ページ: `file-input`）
  - props: `accept`, `actionsRef`, `disabled`, `files`, `form`, `invalid`, `maxFiles`, `maxSize`, `multiple`, `name`, `onFilesChange()`, `onReject()`, `onUploadComplete()`, `onUploadError()`, `onUploadStart()`, `preview`, `required`, `upload`
- **`Input`** — 1 行のテキスト入力。（ページ: `input`）
  - props: `invalid`, `onValueChange()`, `prefix`, `size='sm'|'md'|'lg'`, `suffix`, `type='number'|'search'|'text'|'email'|'password'|'tel'|'url'`
- **`RadioGroup`** — ラジオのグループ。（ページ: `radio-group`）
  - props: `appearance='default'|'segmented'`, `defaultValue`, `disabled`, `invalid`, `name`, `onValueChange()`, `orientation='horizontal'|'vertical'`, `required`, `size='sm'|'md'|'lg'`, `value`
- **`Radio`** — ラジオ。（ページ: `radio-group`）
  - 必須: `value`
  - props: `disabled`
- **`Select`** — セレクト（WAI-ARIA の collapsible dropdown listbox パターン）。（ページ: `select`）
  - props: `defaultOpen`, `defaultValue`, `form`, `invalid`, `name`, `onOpenChange()`, `onValueChange()`, `open`, `options`, `placeholder`, `required`, `size='sm'|'md'|'lg'`, `value`
- **`Option`** — セレクトの選択肢（元の jimble-option）。（ページ: `select`）
  - props: `disabled`, `value`
- **`Switch`** — オン/オフのスイッチ。（ページ: `switch`）
  - props: `checked`, `defaultChecked`, `invalid`, `onChange()`, `size='sm'|'md'|'lg'`
- **`Textarea`** — 複数行のテキスト入力。（ページ: `textarea`）
  - props: `autosize`, `invalid`, `onValueChange()`, `rows`, `size='sm'|'md'|'lg'`

### オーバーレイ

- **`CommandPalette`** — コマンドパレット。（ページ: `command-palette`）
  - props: `commands`, `defaultOpen`, `empty`, `hotkey`, `label`, `load`, `loadDelay`, `loadMinLength`, `onClose()`, `onLoadError()`, `onNavigate()`, `onOpenChange()`, `onSearch()`, `onSelect()`, `open`, `placeholder`
- **`Command`** — コマンドパレットのコマンド 1 つ。（ページ: `command-palette`）
  - props: `disabled`, `group`, `href`, `icon`, `keywords`, `label`, `onSelect()`, `shortcut`, `value`
- **`Dialog`** — モーダルダイアログ。（ページ: `dialog`）
  - props: `alert`, `defaultOpen`, `description`, `footer`, `hideCloseButton`, `onClose()`, `onCloseRequest()`, `onOpenChange()`, `open`, `size='sm'|'md'|'lg'`, `staticBackdrop`, `title`
- **`Drawer`** — 画面の端から出るモーダルのパネル（サイドモーダル・ドロワー・ボトムシート）。（ページ: `drawer`）
  - props: `alert`, `defaultOpen`, `description`, `footer`, `hideCloseButton`, `onClose()`, `onCloseRequest()`, `onOpenChange()`, `open`, `placement='end'|'start'|'top'|'bottom'`, `size='sm'|'md'|'lg'`, `staticBackdrop`, `title`
- **`DropdownMenu`** — ドロップダウンメニュー（WAI-ARIA の menu button パターン）。（ページ: `dropdown-menu`）
  - 必須: `trigger`
  - props: `defaultOpen`, `label`, `onClose()`, `onOpenChange()`, `onSelect()`, `open`, `placement='bottom-start'|'bottom-end'|'top-start'|'top-end'`
- **`MenuItem`** — メニューの項目（元の jimble-menu-item）。（ページ: `dropdown-menu`）
  - props: `disabled`, `href`, `onSelect`, `prefix`, `rel`, `submenu`, `target`, `value`, `variant='danger'|'default'`
- **`MenuSeparator`** — メニューの区切り線（元の jimble-menu-separator）（ページ: `dropdown-menu`）
- **`Popover`** — ボタンの近くに開く、操作できる小さなパネル（ポップオーバー）。（ページ: `popover`）
  - 必須: `trigger`
  - props: `defaultOpen`, `heading`, `hideCloseButton`, `label`, `onClose()`, `onOpenChange()`, `open`, `placement='bottom-start'|'bottom-end'|'top-start'|'top-end'`
- **`Toaster`** — 通知（`toast()`）の置き場。（ページ: `toast`）
  - props: `placement='top'|'bottom'|'bottom-start'|'bottom-end'|'top-start'|'top-end'`
- **`Tooltip`** — 囲んだ要素にマウスを重ねる、またはフォーカスすると、短い補足説明を出すツールチップ。（ページ: `tooltip`）
  - 必須: `text`
  - props: `defaultOpen`, `delay`, `disabled`, `multiline`, `onOpenChange()`, `open`, `placement='top'|'bottom'|'left'|'right'`

## 必ず守ること（間違えやすい点）

### 1. 入力部品には名前（ラベル）を付ける

`Input`・`Textarea`・`Select`・`Combobox`・`DateInput` などの入力部品と、アイコンだけのボタンには、次のいずれかで**名前が必要**。

- `Field` で包み、`label` を付ける（推奨。`hint`・`error`・`required`・`validate` も付けられる）
- `aria-label`
- `Checkbox` / `Switch` / `Radio` は `children` の文字がラベル

```tsx
import { Field, Input } from '@hidemikimura/jimble-ui-react'

export default function Example() {
  return (
    <Field label="メールアドレス" hint="社用アドレスを入力してください">
      <Input type="email" name="email" autoComplete="email" />
    </Field>
  )
}
```

### 2. フォームの値と検証

- 入力部品はネイティブの要素を使っていて、`name` を付けたものだけが普通のフォーム送信（`FormData`）に乗る。`disabled` は送信されない。
- 検証はネイティブの制約（`required`・`type`・`minLength`・`pattern` など）と、`Field` の `validate`（値を受け取り、エラーの文言を返す同期の関数。問題が無ければ `null` など）。エラーの表示は「触れた（blur した）後」か「送信を試みた後」だけ。
- サーバー側のエラーは `Field` の `error` に渡す。
- 詳しい書き方は `references/forms.md` を読む。

### 3. 部品ごとの使い方

**使う部品の参照ファイルを、書き始める前に読む**（`SKILL.md` と同じフォルダの `references/`）。

- **ダイアログ・ドロワー・ポップオーバー・コマンドパレット・ツールチップ・メニュー・通知** → `references/overlays.md`
- **セレクト・コンボボックス・左右分割の選択・木・日付・色・ファイル・コードエディタ** → `references/inputs.md`
- **表・アイコン・スピナー・かんばん** → `references/display.md`（**アイコンは `/icons` から import できる名前だけ**。推測しない）
- **フォームの検証・送信・リセット** → `references/forms.md`
- **AppShell（サイドバー・ヘッダー）・ルーターとの組み合わせ・テーマの CSS 変数** → `references/layout-theme.md`
- **部品ごとの Do / Don't** → `references/dos.md`。部品の選び方に迷ったら読む。
- **すべての props** → `references/api.md`

### 4. ナビゲーションとルーター

jimble-ui-react にルーターは無い。react-router などのリンクを、`NavItem` の `render`、`Breadcrumb` の `renderLink` で差し込む。現在のページには `current` を付ける（判定はアプリの仕事）。`Tabs` の `Tab` と `TabPanel` は `value` で対応させる。

### 5. 見た目のカスタマイズ（この順で）

1. **余白の段階**: `density.css` を読み込み、`<html data-jimble-density="compact|default|comfortable|spacious">`。
2. **既製のテーマ**: `@hidemikimura/jimble-ui-react/themes/<ocean|forest|plum|sand|high-contrast>.css` を読み込む。
3. **CSS 変数**: `:root { --jimble-color-primary-600: #0f766e; }`（全部品に届く）。部品固有の変数（`--jimble-button-radius` など）は `style` か CSS で、その部品か祖先に書く。
4. **`classNames`**: 内部の要素にクラスを足す（`classNames={{ label: 'my-label' }}`）。CSS で `[data-jimble='button'] [data-part='label']` を狙ってもよい。
5. **状態**: root の `data-*` 属性（`[data-jimble='input'][data-invalid]`）。

部品の内部のクラス名（`jb:` で始まる）は非公開で、狙ってはいけない。**色を変えたら、コントラストを確かめる**（主ボタンの背景は白い文字が乗るので 4.5:1 以上、入力欄の枠は 3:1 以上）。

**ダークモード**は CSS の `color-scheme` に従う（`:root { color-scheme: light dark }` で OS に従う、`dark` で常にダーク）。何も書かなければライト。部品はページの `body` を塗らないので、ページの背景・文字の色は自分で指定する。モードで色を変えるなら `light-dark(明, 暗)` で書く。

### 6. 言語

日本語が既定。`import { setLocale } from '@hidemikimura/jimble-ui-react'` と `import en from '@hidemikimura/jimble-ui-react/locales/en'` で `setLocale(en)`。一部だけ変えるには `setMessages({ 'alert.dismiss': '…' })`。

## やってはいけないこと

- ラベルのない入力欄・アイコンだけのボタンを作る。
- ネイティブの `<table>` / `<select>` / `<dialog>` を、部品の代わりに同じ画面へ混ぜて、見た目を CSS で似せる。
- 内部のクラス名（`jb:` で始まる）や、内部の DOM の構造に依存した CSS を書く（`data-part` を使う）。
- 存在しない prop を書く（`references/api.md` にあるものだけを使う）。
- 制御の `value` を渡したのに、`onValueChange` で state を更新しない（入力しても変わらない）。
- `toast()` を使うのに `<Toaster />` を置かない。通知だけに重要な情報を載せる（自動で消える）。

## 対応ブラウザと既知の制約

Chrome / Edge / Firefox / Safari の最新 2 バージョン。Popover API、`<dialog>`、CSS Anchor Positioning を使う。SSR では、ブラウザで動く部分（オーバーレイ・計測）はクライアントで描く。既知の制約: <https://hidemikimura.github.io/jimble-ui-react/guide/limitations/>

## 動作の確かめ方

- ブラウザで開き、キーボードだけで操作してみる（Tab、矢印、Enter、Space、Esc）。
- 入力欄とアイコンボタンに名前があるかを、Testing Library の `getByRole('textbox', { name: '…' })` か axe で確かめる。
- 色を変えたら、コントラスト比を確かめる。
