# リリース手順

リリースは **release-please** が自動化しています。人が行うのは「リリース PR をマージする」ことと、初回の準備だけです。

## 初回の準備（一度だけ）

以下は、リポジトリの持ち主が GitHub / npm で設定します（トークンや権限に関わるため、自動化していません）。

### 1. GitHub

1. **Settings → Actions → General → Workflow permissions**: 「Read and write permissions」を選び、「Allow GitHub Actions to create and approve pull requests」にチェックを入れる（release-please がリリース PR を作るため）。
2. **Settings → Pages → Build and deployment → Source**: 「GitHub Actions」（ドキュメントサイト。設定済み）。
3. （任意）master ブランチを保護し、CI の `check` を必須のチェックにする。

### 2. npm

パッケージ名は `@hidemikimura/jimble-ui-react`（スコープ付き）です。`@hidemikimura` のスコープを持つアカウントで作業します。

npm の Trusted Publishing（トークン不要の認証）は、**パッケージがすでに存在しないと設定できません**。そのため、次の順序で進めます。

1. **初回だけトークンで公開する。**
   1. npmjs.com の **Access Tokens → Generate New Token → Granular Access Token** で、トークンを作る。
      - **Packages and scopes**: まだパッケージが無いので、**スコープ `@hidemikimura` を選び、Read and write** にする。
      - **Expiration**: 短めにする（初回の公開が済んだら消す）。
      - CI から公開するので、2FA を要求しない設定が必要になることがある（画面の表示に従う）。
   2. GitHub の **Settings → Secrets and variables → Actions** に `NPM_TOKEN` として登録する。
   3. 下の「通常のリリース」の手順で、最初のリリース（0.1.0）を公開する。
2. **Trusted Publishing に切り替える。**
   1. npmjs.com のパッケージの **Settings → Trusted publishing** で GitHub Actions を追加する: Organization or user = `hidemikimura`、Repository = `jimble-ui-react`、Workflow filename = `release.yml`。
   2. GitHub の `NPM_TOKEN` と、npm のトークンを**削除**する。
   3. 以後は OIDC で認証して公開される（`--provenance` により、由来が npm のページに表示される）。

手元から `npm publish` で初回を公開してもかまいません（`npm login` のあと、`npm publish`。`prepublishOnly` で検査とビルドが走ります）。provenance は CI でしか作れないので、`package.json` の `publishConfig` には書かず、CI の `npm publish --provenance` だけで付けています。手元から公開した版には provenance が付かないので、2 回目以降は上の CI から公開してください。

## 通常のリリース

1. 変更を master にマージする（Conventional Commits）。
2. release-please が **「chore(master): release x.y.z」というリリース PR** を作る（バージョンと CHANGELOG を更新）。マージするたびに更新される。
3. リリース PR をマージする → タグと GitHub Release が作られ、`publish` ジョブが走る。型・テスト・ビルド・配布物の検査・スモークテストを通ってから、`npm publish --provenance` が実行される。
4. 公開後に、`npm view @hidemikimura/jimble-ui-react` で版を確かめる。

## バージョンの決まり方

| コミット | 1.0 より前 (0.x) | 1.0 以降 |
| --- | --- | --- |
| `fix:` / `perf:` | patch | patch |
| `feat:` | minor | minor |
| `feat!:` / `BREAKING CHANGE:` | **minor**（0.x は minor が互換性を壊してよい） | major |

最初のリリースは **0.1.0** です（`release-please-config.json` の `initial-version`）。

## 手元での確認

公開せずに配布物を確認できます。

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

## 困ったとき

- **リリース PR が作られない**: コミットが Conventional Commits か、`feat` / `fix` などを含むか確認する。`docs` / `chore` だけでは作られない。Actions に PR を作る権限があるかも確認する（上の GitHub の 1）。
- **publish ジョブが 403 / 404 になる**: 初回は、`NPM_TOKEN` にスコープ `@hidemikimura` の Read and write があるか、2FA の設定でトークンが弾かれていないかを確認する。Trusted Publishing に切り替えたあとは、Workflow filename が `release.yml` と一致しているかを確認する。
- **publish ジョブだけが止まった・失敗した**: 実行画面の「Re-run」で再実行すると、release-please が「リリースは作成済み」と判断して、**publish が飛ばされます**。代わりに、Actions の **Release → Run workflow** で、公開するタグ（例: `v0.2.0`）を指定して手動実行する。
- **公開を取り消したい**: 公開から 72 時間以内なら `npm unpublish @hidemikimura/jimble-ui-react@x.y.z` できる。それ以降は `npm deprecate` を使う。
