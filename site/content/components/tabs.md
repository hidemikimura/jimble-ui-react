---
title: Tabs
group: 枠組み
description: タブ
---

`Tabs` は、`TabList` の中の `Tab` と、`TabPanel` を `value` で対応させます（WAI-ARIA の tabs パターン）。

## 使い方

::example tabs/basic

::example tabs/manual

::example tabs/controlled

## 注意

- 最初に選ぶタブは `defaultValue` で指定します（省略すると最初の有効なタブ）。選択を自分で持つときは `value` と `onValueChange` を使います。
- 既定（`activation="auto"`）では、矢印キーで移動すると同時に切り替わります。パネルの中身が重い場合は `manual` にすると、フォーカスを動かしてから Enter / Space で切り替えられます。
- 利用者の操作で選択が変わると、`onValueChange` が新しい `value` で呼ばれます。
- 無効なタブ（`disabled`）は、矢印キーでも選べません。
- 全体の名前は `label` で付けます（`TabList` の `aria-label` になります）。
- 選ばれていない `TabPanel` は `hidden` で隠れるだけで、中身は描画したまま残ります（入力の途中の値も消えません）。

## キーボード操作

| キー                     | 動作                                                                        |
| ------------------------ | --------------------------------------------------------------------------- |
| Tab                      | タブの一覧に入る（選択中のタブ）。もう一度でパネルへ                        |
| → / ← （縦向きは ↓ / ↑） | 次 / 前のタブへ（無効は飛ばす。端は循環）。自動切り替えなら同時に切り替わる |
| Home / End               | 最初 / 最後のタブへ                                                         |
| Enter / Space            | （`manual` のとき）フォーカス中のタブに切り替える                           |

## カスタマイズ

`Tabs`・`TabList`・`Tab`・`TabPanel` は、それぞれの要素に `className` を足せます。状態は data 属性で CSS から選べます: `Tabs` の `data-orientation`、選ばれている `Tab` の `data-selected`。

## Do / Don't

::dos tabs

## API

::api Tabs,TabList,Tab,TabPanel
