---
title: SidebarNav
group: 枠組み
description: サイドバーのナビゲーション
---

`SidebarNav` は、リンクの一覧です。`NavItem`（リンク）と、折りたためる `NavGroup` を並べます。`nav` ランドマークで、名前は `label`（既定は「メインメニュー」）です。

## 使い方

::example sidebar-nav/basic

::example sidebar-nav/router

## 注意

- 現在のページの項目に `current` を付けます（`aria-current="page"` になります）。現在のページの判定は、アプリ（またはルーター）が行います。
- `NavItem` は `href` があればリンク（`<a>`）、無ければボタン（`<button type="button">`）になります。ボタンの項目の動作は `onClick` で書きます。
- ルーター（react-router など）と組み合わせるときは、`render` で自分のリンクの部品に描かせます。受け取った属性（`className`・`aria-current`・`children` など）を、そのまま広げてください。react-router なら `render={(props) => <Link {...props} to="/orders" />}` です。
- 件数などは `badge` で後ろに置けます（細い表示では見えなくなり、読み上げには残ります）。
- 現在のページを含むグループは、最初から開きます（`defaultOpen` を指定しないとき）。開閉を自分で持つときは `open` と `onOpenChange` を使います。
- グループは、見出しのボタンで開閉します（`aria-expanded`）。
- `compact` を付けると、項目がアイコンだけの細い表示になります（項目名は読み上げに残ります。アイコンのない項目は頭文字が出ます）。グループの子項目は隠れます。[AppShell](../app-shell/) の `sidebar` に置くと、`sidebarCollapsible` の細い表示に合わせて自動で切り替わります。

## キーボード操作

すべてのリンクとグループのボタンが、Tab で順に移動できます（矢印キーでの移動は使いません）。グループのボタンは Enter / Space で開閉します。

## カスタマイズ

### テーマ（色・アイコンの大きさ）

項目の色とアイコンの大きさは、CSS 変数で変えられます（`SidebarNav` の `style`、またはその外側に指定します）。既定は意味トークンなので、指定しなければ今までと同じ見た目です。サイドバー自体の背景は、[AppShell](../app-shell/) の `--jimble-app-shell-sidebar-bg` です（`SidebarNav` は背景を持ちません）。

| CSS 変数                                   | 既定値                              | 説明                                                                |
| ------------------------------------------ | ----------------------------------- | ------------------------------------------------------------------- |
| `--jimble-sidebar-nav-text`                | `--jimble-color-text`               | 項目の文字色                                                        |
| `--jimble-sidebar-nav-icon-color`          | `--jimble-color-text-muted`         | アイコンと開閉の矢印の色                                            |
| `--jimble-sidebar-nav-current-icon-color`  | `--jimble-sidebar-nav-icon-color`   | 現在のページのアイコンの色                                          |
| `--jimble-sidebar-nav-icon-size`           | アイコン自身の大きさ（1.25rem）     | アイコン（`Icon`）の大きさ。`<svg>` を直接入れた場合は効きません    |
| `--jimble-sidebar-nav-hover-bg`            | `--jimble-color-surface-sunken`     | マウスを重ねた項目の背景（細い表示の頭文字の背景も同じ）            |
| `--jimble-sidebar-nav-current-bg`          | `--jimble-color-surface-accent`     | 現在のページの背景                                                  |
| `--jimble-sidebar-nav-current-text`        | `--jimble-color-text-accent`        | 現在のページの文字色                                                |
| `--jimble-sidebar-nav-ring-focus`          | `--jimble-color-ring-focus`         | フォーカスの輪郭の色                                                |

暗い背景で使う例は、[AppShell](../app-shell/) の「色とアイコンの大きさを変える」を参照してください。

内部の要素には、`classNames` でクラスを足せます（元の `::part()` の代わり）。`NavItem` の `className` はリンク（ボタン）に、`NavGroup` の `className` は一覧の項目（`li`）に付きます。

## Do / Don't

::dos sidebar-nav

## API

::api SidebarNav,NavGroup,NavItem
