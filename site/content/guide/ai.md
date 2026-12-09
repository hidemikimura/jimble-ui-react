---
title: AI から使う
order: 9
description: Claude Code などの AI に jimble-ui-react を正しく使わせるための skill
---

jimble-ui-react には、AI（Claude Code など）が jimble-ui-react の部品で画面を正しく書くための **skill** があります。props の名前を推測して間違える、ラベルを付け忘れる、制御の `value` を渡して state を更新しない、`<Toaster />` を置き忘れる、といった間違えやすい点を、あらかじめ伝えられます。

## skill を置く

skill は、パッケージの `skills/jimble-ui-react/` にあります（リポジトリでは [`skills/jimble-ui-react/`](https://github.com/hidemikimura/jimble-ui-react/tree/master/skills/jimble-ui-react)）。使うプロジェクトの `.claude/skills/` にフォルダーごとコピーすると、Claude Code が、jimble-ui-react の部品で画面を書く・直すときに自動で読みます。

```bash
# プロジェクトの直下で（jimble-ui-react をインストールしたあと）
mkdir -p .claude/skills
cp -r node_modules/@hidemikimura/jimble-ui-react/skills/jimble-ui-react .claude/skills/
```

- jimble-ui-react を更新したら、もう一度コピーしてください（skill の中の props の一覧は、そのバージョンの部品から作られています）。
- コピーはチームで共有できます（`.claude/skills/` をコミットする）。
- `.claude/skills/` を読まない AI エージェント（AGENTS.md を読むものなど）には、`AGENTS.md` などに「jimble-ui-react の部品を使うときは `.claude/skills/jimble-ui-react/SKILL.md` を読む」と書いておきます。

## skill の内容

| ファイル                 | 内容                                                                                                                                                                                                                                         |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SKILL.md`               | 呼び出すたびに読まれる本体。読み込み方、共通の規約（制御・非制御、コールバックの引数、差し込み口）、全部品の早見（部品ごとの主な props とドキュメントのページ）、必ず守ること（ラベル、フォームの検証、ルーター、カスタマイズの順序、言語）、やってはいけないこと |
| `references/api.md`      | 全部品の props の一覧（型と説明）。このサイトの API の表と同じ内容                                                                                                                                                                         |
| `references/dos.md`      | 部品ごとの Do / Don't。このサイトの各ページの「Do / Don't」と同じ内容                                                                                                                                                                      |
| `references/` のほか     | 部品の種類ごとの詳しい注意（フォーム、オーバーレイ、入力部品、表示、レイアウトとテーマなど）。`SKILL.md` が、使う部品に合わせて読む場所を案内します                                                                                         |

`SKILL.md` は短く保ち、詳しいことは `references/` に分けています。AI は、必要になったときだけ `references/` を読むので、毎回の読み込みが軽く済みます。

skill は、部品の props の型と JSDoc、このサイトの動く例と Do / Don't から自動で生成しています（リポジトリの `scripts/gen-skill.ts`）。生成物が部品のソースと食い違っていないかは、`npm run gen:check` で確かめています。

## そのほかの AI・ツール向けの資料

| 資料                       | 場所                                                                                                           |
| -------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 型定義                     | パッケージに同梱（`node_modules/@hidemikimura/jimble-ui-react/dist/types/`）。props の補完と型の検査に使えます |
| ドキュメントとすべての例   | このサイト。各ページの例のコードは、そのままコピーして動きます                                                 |

## AI が書いたコードの確認

AI が書いたコードでも、**キーボードだけで操作して確かめてください**（Tab、矢印、Enter、Space、Esc）。入力欄とアイコンだけのボタンに名前が付いているかも確認します。ラベルの付け忘れは、ほとんどの部品で警告が出ないため、実行しても気づけません。Testing Library の `getByRole('textbox', { name: '…' })` や axe で確かめるのが確実です。詳しくは [アクセシビリティ](../accessibility/) を参照してください。
