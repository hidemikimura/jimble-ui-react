---
title: Stepper
group: 表示
description: 段階を踏む入力の、今の位置と進み具合
---

`Stepper` は、段階を踏む入力（予約の登録の「店舗 → プラン → 日時 → 確認」など）の、今の位置と進み具合を見せます。直下に `Step` を並べます。

## 使い方

::example stepper/basic

`value` に、今の段階の `Step` の `value` を渡します。それより前の段階は「済」（チェック）、今の段階は「現在」、後ろは「未」です。`value` を空（省略）にすると先頭が現在です。`value` を省いた `Step` の値は、並び順の番号（`"1"`、`"2"`…）になります。補足（選んだ値の要約など）は、`description` に渡します。

::example stepper/vertical

- `orientation="vertical"` で縦に並びます。**横の並びも、幅が約 32rem より狭いと縦になります。**
- `size="sm"` で小さくできます。
- その段階に誤りがあるときは、`Step` に `error` を付けます（警告のアイコンと危険色。読み上げにも「エラーあり」と伝わります）。

::example stepper/navigable

`navigable` を付けると、**済の段階**をクリック・Enter / Space で選べて、`onStepChange` がその段階の `value` で呼ばれます。**部品は `value` を変えません**。アプリが検証して（必要なら、離れてよいかを確かめて）、`value` を変えます。現在・未の段階と、`disabled` を付けた段階は、選べません。エラーのある済の段階は、直しに戻れるように、選べます。

## 注意

- `Step` は `Stepper` の**直下**に置きます（自分の部品や Fragment で包むと、段階として数えられません）。
- `value` がどの `Step` にも合わないと、すべて「未」になります（開発中はコンソールに警告が出ます）。

### アクセシビリティ

- 全体は `nav`（`label` で名前を付ける。既定は「進行状況」）の中の順序付きリストです。各段階は、「3/8 プラン：済」のように、番号・総数・名前・状態を読み上げ、現在の段階は `aria-current="step"` です。文言は辞書（`stepper.*`）で変えられます。
- 色だけで状態を伝えません。済はチェック、エラーは警告のアイコンです。
- 押せる段階は、本物の `<button>` で、Tab で移動できます。

## カスタマイズ

済・現在・未の色と、つなぎ線の色は、CSS 変数で変えられます（`--jimble-stepper-complete-color`・`-current-color`・`-upcoming-color`・`-connector-color`）。丸・名前・補足・つなぎ線は、`Step` の `classNames`（`indicator`・`label`・`description`・`connector`）でクラスを足せます（元の `::part()` の代わり）。各段階の `li` には `data-status`（`complete` / `current` / `upcoming`）と `data-error` が付くので、CSS から状態を選べます。

## Do / Don't

::dos stepper

## API

::api Stepper,Step
