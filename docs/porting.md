# 元の jimble-ui（Web Components）から React へ移植するときの約束

元のリポジトリ: <https://github.com/hidemikimura/jimble-ui>（Lit 3 + Tailwind CSS v4）。
見た目・トークン・アクセシビリティ・日本語の既定は元と同じにし、API は React の慣習に合わせる。

## ファイル構成

```
src/components/<kebab-name>/<PascalName>.tsx       部品本体（関連する子部品も同じフォルダ）
src/components/<kebab-name>/<PascalName>.test.tsx  テスト（Vitest + Testing Library + axe）
src/components/<kebab-name>/index.ts               公開する名前と型の re-export
playground/demos/<PascalName>Demo.tsx              遊び場の例（`export const title` と `export default`）
```

共通の道具は `src/internal/`（`cx`、`useMergedRef` / `useFormReset`（form-helpers）、`useControllableState`、`useIme`、`useFieldControl`、`focus`、
`modal-stack`、`scroll-lock`、`typeahead`、`text-match`、`render-icon`、`env` の `warn`）。
文言は `useTranslate()`（`src/i18n`）で引く。辞書のキーは元と同じ（`src/i18n/messages.ts`）。

## スタイル（破ると壊れるもの）

1. **Tailwind のクラスにはすべて接頭辞 `jb:` を付ける**（`jb:flex`、`jb:hover:bg-(--_bg-hover)`、
   `jb:[--_h:var(--jimble-button-height,2rem)]`）。利用者の Tailwind・CSS と衝突させないため。
   変種は接頭辞の後に付ける（`jb:hover:…`、`jb:focus-visible:…`、`jb:data-[open]:…`）。
2. **クラスは完全な文字列リテラルで書く**（`` `jb:bg-${x}` `` の組み立て禁止）。生の色（`bg-indigo-600`、`#4f46e5`）は使わない。
3. **任意値の中でトークンを参照するときは `var(--_t-…)`** を使う。元の `var(--color-X)` → `var(--_t-color-X)`、
   `var(--shadow-X)` → `var(--_t-shadow-X)`、`var(--radius-X)` → `var(--_t-radius-X)`、`var(--spacing)` → `var(--_t-spacing)`、
   `var(--font-X)` → `var(--_t-font-X)`。ユーティリティ（`jb:bg-primary-600`、`jb:text-fg-muted`、`jb:ring-line-control`、
   `jb:rounded-control`、`jb:shadow-overlay`）はそのまま使える（テーマが同じ）。
   `--_t-*` は `.jimble` の要素でだけ宣言されるので、**部品の root（ポータル先の root も）に `jimble` クラスを必ず付ける**。
4. 任意値の演算子の前後は `_` で空白を入れる（`jb:h-[calc(100dvh_-_var(--_hh))]`）。
5. 同じ要素に `jb:rounded-*` と `jb:[border-radius:var(--jimble-…-radius,…)]` を両方付けない。
6. 元の `*.host.css`（`:host(...)`）は、root 要素のクラスに置き換える（`display: inline-block` → `jb:inline-block` など）。
   Tailwind で書けないもの（forced-colors の複雑な指定など）だけ `src/components/<name>/<name>.css` に書く
   （素の CSS。セレクタは `[data-jimble='<name>']` と `[data-part='…']` を使う）。そのファイルは中央の
   `src/styles/components.css` に import される（統合する人が足す）。
7. 元の `--jimble-<部品>-*` の CSS 変数（`@cssprop`）は、同じ名前・同じ既定値で受ける（公開 API）。

## API（React の慣習）

| 元（Web Components）            | React 版                                                                            |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| 属性・プロパティ（kebab-case）  | props（camelCase）。真偽属性は boolean の prop                                      |
| `value` / `checked`             | 制御（`value` + `onChange`）と非制御（`defaultValue`）の両方。`useControllableState` |
| `jimble-change` などのイベント  | `onChange` / `onOpenChange` / `onClose` などのコールバック（引数は値そのもの優先）   |
| 既定スロット                    | `children`                                                                          |
| 名前付きスロット                | 同じ名前の `ReactNode` の prop（`prefix`、`suffix`、`footer` など）                   |
| `::part(x)`                     | 要素に `data-part="x"` を付け、`classNames?: Partial<Record<Part, string>>` で足せる |
| `:state(x)`                     | root に `data-x` 属性（`data-loading`、`data-open` など）                             |
| ElementInternals の role / aria | ネイティブ要素・ARIA 属性をそのまま付ける（light DOM なので IDREF も使える）          |
| メソッド（`show()` など）       | 原則は制御 props（`open` + `onOpenChange`）。命令的 API が要るものだけ `ref` で公開   |

- root 要素には `jimble` クラスと `data-jimble="<kebab-name>"` を付ける。`className` は root に足す。
  残りの props（`...rest`）は root（ネイティブのフォーム部品なら、その input など、意味的に正しい要素）に渡す。
- React 19: `ref` は普通の prop（`ComponentPropsWithRef<'button'>` を継承）。`forwardRef` は使わない。
- 開発時の警告は `warn('<部品名>', '…')`（本番では消える）。
- フォーム部品はネイティブの要素（`<input>` など）を使い、`name` で普通のフォーム送信に乗る。
  Field の中では `useFieldControl` で id・`aria-describedby`・`aria-invalid`・`required`・触れた後の検証メッセージを連携する。
  フォーカスを受ける要素と検証する要素が違う部品は、`touch(el, value?)` で「触れた」にする。
  部品自身の検証メッセージ（形式・アップロード中など）がある部品は、`withOwnValidity(el, message)`（src/internal/own-validity.ts）で包んでから
  `onValueChange` / `touch` に渡す（Field の validate の結果に上書きされない）。
- IME: Enter・Esc・先頭文字検索の処理の前に `useIme().isComposing(e)` で除外する。
- オーバーレイはネイティブ機能に任せる（`<dialog>` の `showModal()`、Popover API）。背面のスクロールは `lockScroll` / `unlockScroll`、
  閉じた後のフォーカスは `getReturnFocusTarget` / `restoreFocus`、モーダルの重なりは `pushModal` / `popModal`。

## テスト

- 各部品に `*.test.tsx`。描画・操作（`@testing-library/user-event`）・制御/非制御・キーボード操作・`classNames`・ref・
  axe（`expect(await axe(container)).toHaveNoViolations()`）を確かめる。元の `*.test.ts` の観点を参考にする。
- テスト名は振る舞いを英語で書く（`it('closes on Escape', …)`）。AAA の順。
- jsdom に無い・不完全な API（`<dialog>`、Popover API の表示、matchMedia、ResizeObserver）は `src/test/dom-polyfills.ts` に最小限の代替がある。
- `npx vitest run src/components/<name>` で部品ごとに実行できる。`npx tsc --noEmit` で型も通す。
