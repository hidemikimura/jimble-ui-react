# @hidemikimura/jimble-ui-react

管理画面向け UI コンポーネントライブラリ [jimble-ui](https://github.com/hidemikimura/jimble-ui) の **React 版**です（React 19 + Tailwind CSS v4 + TypeScript）。
見た目・トークン（`--jimble-*`）・アクセシビリティ・日本語の既定は元の Web Components 版と同じで、API は React の慣習（制御 / 非制御、`children`、コールバック）に合わせています。Web Components は含みません。

- **ドキュメント**: <https://hidemikimura.github.io/jimble-ui-react/>（すべての部品の動く例・props の表・Do / Don't）
- **AI 向けの skill**: [`skills/jimble-ui-react/`](skills/jimble-ui-react/SKILL.md)。プロジェクトの `.claude/skills/` にコピーすると、Claude Code などがこのライブラリの正しい書き方で画面を作ります（[使い方](https://hidemikimura.github.io/jimble-ui-react/guide/ai/)）

- **密度を詰めたデザイン**（既定のコントロールの高さは 36px）。インディゴのアクセント、`shadow-sm` + `ring` の縁取り
- **アクセシビリティ**: WCAG 2.2 AA と WAI-ARIA Authoring Practices を目標に、すべての部品を axe で自動テストしています
- **日本語が既定**。辞書を差し替えれば他の言語にできます。IME の変換中の Enter / Esc で誤動作しません
- **利用側に Tailwind は不要**。ビルド済みの CSS を 1 つ読み込むだけです。部品のクラスは接頭辞 `jb:` 付きで、利用者の Tailwind・CSS と衝突しません（ページ全体のリセットもしません）

## 使い方

```sh
npm install @hidemikimura/jimble-ui-react
```

```tsx
import '@hidemikimura/jimble-ui-react/styles.css'
import { Button, Field, Input, Toaster, toast } from '@hidemikimura/jimble-ui-react'

export function App() {
  return (
    <>
      <Field label="氏名" hint="姓と名の間に空白" required>
        <Input name="name" />
      </Field>
      <Button variant="primary" onClick={() => toast.success('保存しました')}>
        保存
      </Button>
      <Toaster />
    </>
  )
}
```

アイコンは使う分だけ読み込めます（ツリーシェイクされます）。

```tsx
import { Icon } from '@hidemikimura/jimble-ui-react'
import { check, trash } from '@hidemikimura/jimble-ui-react/icons'

<Icon icon={check} label="完了" />
```

## 部品

| 分類         | 部品                                                                                         |
| ------------ | -------------------------------------------------------------------------------------------- |
| レイアウト   | AppShell, SidebarNav / NavItem / NavGroup, PageHeader, Stack, Grid, Card                      |
| ナビゲーション | Breadcrumb, Pagination, Tabs, Stepper, DropdownMenu / MenuItem, CommandPalette / Command     |
| 表示         | Badge, Tag / TagGroup, Avatar / AvatarGroup, Alert, Banner, EmptyState, DescriptionList, Spinner, Progress, Skeleton, Icon, Tooltip, Popover |
| 操作         | Button                                                                                       |
| フォーム     | Field, Input, Textarea, Select, Combobox, Checkbox, Switch, RadioGroup / Radio, DateInput, ColorInput, FileInput, DualListbox |
| データ       | Table, Tree / TreeItem, Kanban / KanbanColumn / KanbanCard                                    |
| オーバーレイ | Dialog, Drawer, Toast（`toast()` + `<Toaster />`）                                            |
| エディタ     | CodeEditor（別の入口。下記）                                                                 |

CodeEditor は CodeMirror 6 を使うので、全部入りとは別の入口から読み込みます（使わないアプリに CodeMirror が入らないように）。

```tsx
import { CodeEditor } from '@hidemikimura/jimble-ui-react/code-editor'
```

router は移植しません（React のアプリは react-router などを使うため）。SidebarNav・Breadcrumb は `render` / `renderLink` で、任意のルーターのリンク部品を差し込めます。

## 元の Web Components 版との対応

| 元                              | React 版                                                                   |
| ------------------------------- | -------------------------------------------------------------------------- |
| 属性・プロパティ                | props（camelCase）                                                         |
| `value` / `checked`             | 制御（`value` + `onChange` / `onValueChange`）と非制御（`defaultValue`）    |
| `jimble-*` イベント             | `onChange` / `onOpenChange` / `onClose` などのコールバック                 |
| スロット                        | `children` と、同じ名前の `ReactNode` の prop（`prefix`、`suffix`、`footer`） |
| `::part(x)`                     | `classNames={{ x: '…' }}`、または CSS で `[data-part='x']`                  |
| `:state(x)`                     | root の `data-x` 属性（`[data-loading]` など）                              |
| `jimble-button.round { … }`     | `className` か `[data-jimble='button']` のセレクタ                          |

## カスタマイズ

元と同じ CSS 変数がそのまま使えます。ページの一部だけで上書きしても効きます。

```css
:root {
  --jimble-color-primary-600: #0f766e;
}
.round[data-jimble='button'] {
  --jimble-button-radius: 9999px;
}
[data-jimble='button'] [data-part='label'] {
  letter-spacing: 0.05em;
}
```

余白は 4 段階（`density.css` を読み込み、`<html data-jimble-density="comfortable">`。`compact`・`default`・`comfortable`・`spacious`）、
テーマは `themes/{forest,ocean,plum,sand,high-contrast}.css`、ダークモードはページの `color-scheme: dark` に従います（`light-dark()`）。

```ts
import '@hidemikimura/jimble-ui-react/density.css'
import '@hidemikimura/jimble-ui-react/themes/forest.css'
```

## 言語

```ts
import { setLocale } from '@hidemikimura/jimble-ui-react'
import en from '@hidemikimura/jimble-ui-react/locales/en'
setLocale(en)
```

## 開発

```sh
npm install
npm run dev        # 遊び場（playground/）を起動。http://localhost:5183
npm test           # 単体テスト（Vitest + Testing Library + axe）と CSS の約束の検査
npm run typecheck
npm run build      # dist/ を作る
npm run lab        # テーマを作るサンプルサイト（theme-lab/）を起動。http://localhost:5199
npm run dev:site   # ドキュメントサイト（site/）を起動。http://localhost:5190
npm run build:site # site/dist/ を作る（GitHub Pages へは .github/workflows/pages.yml が master への push でデプロイ）
npm run gen:skill  # skills/jimble-ui-react/ を作り直す（部品の props・ドキュメントの例・Do / Don't から生成）
npm run gen:check  # 生成物（アイコン・CSS の変数・skill）が最新か確かめる
npm run check-package && npm run pack-smoke  # 配布物の検査（publint・型の解決・npm pack したものを使ってみる）
```

ドキュメントの書き方は [site/README.md](site/README.md) にあります。GitHub Pages を初めて使うときは、リポジトリの Settings → Pages の Source を「GitHub Actions」にします。

テーマ（CSS 変数）を画面で確かめながら作るには、[theme-lab](theme-lab/README.md) を使います。

移植の約束は [docs/porting.md](docs/porting.md)、リリースの手順は [docs/release.md](docs/release.md) にあります。

## ライセンス

MIT。アイコンは [Heroicons](https://heroicons.com/)（MIT。`icons/LICENSE-heroicons`）。
