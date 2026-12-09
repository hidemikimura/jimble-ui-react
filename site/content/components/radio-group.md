---
title: RadioGroup
group: 入力
description: ラジオボタンのグループ
---

`RadioGroup` の中に `Radio` を並べます。`Radio` はネイティブの `<input type="radio">` で、選ばれたものの `value` が、グループの `name` で送信されます（`name` を省略すると、グループ分けのための名前が自動で付きます。その場合は送信には向きません）。

値は、制御（`value` + `onValueChange`）でも非制御（`defaultValue`）でも扱えます。未選択は空文字です。フォームの reset では `defaultValue` に戻ります。

## 使い方

::example radio-group/basic

::example radio-group/horizontal

## キーボード操作

ネイティブのラジオのまま、WAI-ARIA の radio group パターンに従います。

| キー  | 動作                                                                                   |
| ----- | -------------------------------------------------------------------------------------- |
| Tab   | グループに入る（選択中のラジオ、なければ最初の有効なラジオ）。もう一度でグループを出る |
| ↓ / → | 次の有効なラジオへ移動して選択（末尾は先頭へ循環）                                     |
| ↑ / ← | 前の有効なラジオへ移動して選択                                                         |
| Space | フォーカス中のラジオを選択                                                             |

グループにはラベルが必要です。`Field` の `label` か、`aria-label`（`aria-labelledby`）を付けてください。Field の中では、Field のラベルがグループの名前になります。

::example field/group

## 区切った見た目（segmented）

`appearance="segmented"` で、ボタンを横につなげた見た目（セグメンテッドコントロール）になります。表示の切り替え（一覧・カード）や、集計の単位（日・週・月）など、2〜5 個ほどの短い選択肢から 1 つを選ぶときに使います。キーボード操作・値・フォームへの参加は、ふつうのラジオと同じです。選ばれたものは、面・枠・影・太字で示します（色だけに頼りません）。`orientation` は効かず、常に横並びです。

::example radio-group/segmented

## カスタマイズ

内部の要素には `classNames` でクラスを足せます（`RadioGroup` は `base`、`Radio` は `base`・`indicator`・`label`。segmented には `indicator` はありません）。状態は、グループの root の `data-orientation`・`data-appearance`・`data-disabled`・`data-invalid`、`Radio` の root の `data-checked`・`data-disabled`・`data-segmented` で選べます。

## Do / Don't

::dos radio-group

## API

::api RadioGroup,Radio
