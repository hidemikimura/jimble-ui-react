# ドキュメントサイト（site/）

GitHub Pages で公開するドキュメントです。Markdown（`content/`）と、動く例（`examples/`）と、Do / Don't（`dos/`）から、静的な HTML を生成します。API の表は、部品の props の型と JSDoc から自動で作ります（`scripts/lib/api.ts`）。

```bash
npm run dev:site    # http://localhost:5190 （content / examples / dos を保存すると作り直す）
npm run build:site  # site/dist に出力（GitHub Pages では SITE_BASE=/jimble-ui-react/）
```

## ファイル

| 場所                              | 中身                                                                  |
| --------------------------------- | --------------------------------------------------------------------- |
| `content/index.md`                | トップページ                                                          |
| `content/guide/<名前>.md`         | ガイド（`order` の順にサイドバーへ並ぶ）                              |
| `content/components/<名前>.md`    | 部品のページ。`<名前>` は元の jimble-ui と同じ kebab-case（`app-shell`） |
| `examples/<部品>/<名前>.tsx`      | 動く例。ページでは、動く例と、そのソースを出す                        |
| `dos/<部品>.md`                   | Do / Don't（`## Do` と `## Don't` の箇条書き）                        |
| `plugins/pages.ts`                | 生成のしくみ                                                          |
| `src/`                            | ページで動くスクリプトと、サイト自体の CSS                            |

## ページの書き方

先頭に front matter を書きます。

```md
---
title: Button          # 部品の名前（PascalCase）。ガイドは日本語の見出し
group: 入力            # 部品のページだけ: 枠組み / 表示 / 入力 / オーバーレイ
order: 1               # ガイドだけ: 並び順
description: 操作の実行・ページ遷移に使うボタン
---
```

本文の行頭に、次の指示を 1 行ずつ書けます。

- `::example <部品>/<名前>` … `examples/<部品>/<名前>.tsx` を、動く例とソースで出す
- `::api <部品名>[,<部品名>…]` … props の表（`::api Tabs,TabList,Tab,TabPanel`）
- `::dos <部品>` … Do / Don't
- `::icons` … アイコンの一覧

部品のページの見出しは、`Button`（`content/components/button.md`）にそろえます: 説明 → `## 使い方`（例）→ `## 注意` → `## キーボード操作`（あれば）→ `## カスタマイズ`（あれば）→ `## Do / Don't` → `## API`。

リンクは、ページからの相対パスで書きます（部品のページからガイドへは `../../guide/forms/`、トップからは `guide/forms/`）。GitHub Pages のサブパスでも、そのまま動きます。

## 例の書き方

- 先頭の行に `// title: 見出し` を書く。画面全体に広がる例（AppShell など）は、次の行に `// frame: 高さ(px)` も書くと、iframe の単体ページで表示する。
- `export default function Example()` を 1 つ書く。利用者がそのままコピーして動く形にする（`@hidemikimura/jimble-ui-react` と `/icons`・`/code-editor` から読み込む。リポジトリの中の相対パスは使わない）。
- 並べ方は `Stack`（`direction="horizontal" gap={2} wrap` など）と `Grid` で書く。サイトの CSS のクラスや、Tailwind のクラスには頼らない（利用者のアプリには無い）。
- 状態は React の state で持つ。`toast()` は、ページに置いてある `Toaster` に出る。
- 文言は日本語。元の jimble-ui の例（`site/examples/<部品>/*.html`）と同じ内容にそろえる。
