# リリース手順

バージョンと CHANGELOG は **release-please**（GitHub Actions）が作り、**npm への公開は手元から `npm publish`** で行います。

## 準備（一度だけ）

1. GitHub の **Settings → Actions → General → Workflow permissions** で、「Read and write permissions」と「Allow GitHub Actions to create and approve pull requests」を有効にする（release-please がリリース PR を作るため。設定済み）。
2. 手元で npm にログインする（`@hidemikimura` のスコープを持つアカウント。二段階認証を有効にしておく）。

```sh
npm login
npm whoami   # hidemikimura と出れば OK
```

## 通常のリリース

1. 変更を master にマージする（Conventional Commits。`feat` / `fix` などがあると、リリース PR が作られる）。
2. release-please が **「chore(master): release x.y.z」というリリース PR** を作る（package.json の版と CHANGELOG を更新）。マージするたびに更新される。
3. リリース PR をマージする → タグ（`vx.y.z`）と GitHub Release が作られる。
4. 手元で master を最新にして、公開する。

   ```sh
   git switch master
   git pull
   npm ci
   npm publish
   ```

   `npm publish` は、先に `prepublishOnly` で次を確かめ、どれかが失敗すると公開しない。
   - `check-release`: master にいて、コミットしていない変更がなく、`origin/master` と同じコミットで、その版がまだ npm に無い
   - 生成物が最新（`gen:check`）・型・テスト・ビルド
   - 配布物の検査（`check-package`: publint + are-the-types-wrong）
   - `pack-smoke`: npm pack したものを空のプロジェクトに入れ、サーバー描画・Vite のビルド・型を確かめる

   二段階認証のコードを聞かれたら入力する。
5. 公開されたか確かめる。

   ```sh
   npm view @hidemikimura/jimble-ui-react version
   ```

## バージョンの決まり方

| コミット | 1.0 より前 (0.x) | 1.0 以降 |
| --- | --- | --- |
| `fix:` / `perf:` | patch | patch |
| `feat:` | minor | minor |
| `feat!:` / `BREAKING CHANGE:` | **minor**（0.x は minor が互換性を壊してよい） | major |

## 手元での確認（公開しない）

```sh
npm run build
npm run check-package   # publint + are-the-types-wrong（moduleResolution: node16 / bundler）
npm run pack-smoke      # npm pack したものを空のプロジェクトに入れ、サーバー描画・Vite のビルド・型を確認
npm pack --dry-run      # 含まれるファイルの一覧
```

配布物の決まり:

- ESM のみ。React 19 は peerDependency（利用者が入れる）。CodeMirror は dependency（`/code-editor` を使うときだけ読み込まれる）。
- 部品の入口（`.` と `./code-editor`）には `'use client'` を付ける（`vite.config.ts` の `banner`）。
- 型定義の相対 import には、ビルドの後で拡張子を付ける（`scripts/fix-dts-extensions.ts`。node16 / nodenext の利用者のため）。
- `skills/jimble-ui-react/` を同梱する。
- 手元から公開するので、provenance は付かない。

## 困ったとき

- **リリース PR が作られない**: コミットが Conventional Commits か、`feat` / `fix` などを含むか確認する。`docs` / `chore` だけでは作られない。
- **`check-release` で止まった**: 表示された理由を直す。リリース PR のマージを取り込んでいない（`git pull`）、作業中の変更がある、すでに公開した版を出そうとしている、のどれか。
- **テストが手元だけで失敗する**: ほかの重い処理を止めてから、もう一度 `npm publish` する。続くようなら、そのテストを直す（CI の結果も確認する）。
- **公開を取り消したい**: 公開から 72 時間以内なら `npm unpublish @hidemikimura/jimble-ui-react@x.y.z` できる。それ以降は `npm deprecate` を使う。
