---
title: Kanban
group: 表示
description: カンバンボード（列の間でカードをドラッグして動かす）
---

`Kanban` は、`KanbanColumn`（列）の中に `KanbanCard`（カード）を並べたボードです。カードは、列の間や列の中を動かせます。**並びはアプリが持ちます（制御）。** カードを動かそうとすると `onCardMove` が呼ばれるので、そこで state を更新するとカードが動きます（`moveCard()` で新しい並びを作れます）。カードの中身は、自由な JSX（見出し・バッジ・担当者など）で書きます。

```tsx
import { Kanban, KanbanCard, KanbanColumn, moveCard, type KanbanBoard } from '@hidemikimura/jimble-ui-react'

const [board, setBoard] = useState<KanbanBoard>({ todo: ['t1', 't2'], done: [] })

<Kanban label="タスク" onCardMove={(move) => setBoard((b) => moveCard(b, move))}>
  <KanbanColumn value="todo" heading="未着手">
    {board.todo.map((id) => <KanbanCard key={id} value={id}>{titles[id]}</KanbanCard>)}
  </KanbanColumn>
  …
</Kanban>
```

## 使い方

::example kanban/basic

::example kanban/events

::example kanban/readonly

## 動かし方

| 方法                                | 操作                                                                                                                                                                        |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| マウス・ペン                        | カードをドラッグします（挿入位置が線で示されます。端に近づくと自動でスクロールします）                                                                                      |
| タッチ                              | カードを**長押し**してからドラッグします（先に指を動かすと、画面のスクロールになります）                                                                                    |
| ポインター 1 本（ドラッグの代わり） | カード右上の移動ボタンを押し、出てくる「ここに移動」を押します。列の末尾にも出ます。ドラッグできない人のための方法です（WCAG 2.5.7）                                        |
| キーボード                          | カードにフォーカスして **Alt + ← / →** で隣の列へ、**Alt + ↑ / ↓** で列の中を動かします。**Space / Enter** で、移動ボタンと同じ「移動先を選ぶ」を始めます（Esc で取り消し） |

- Esc で、ドラッグも取り消せます。カード内のリンク・ボタン・入力欄の上では、ドラッグは始まりません。
- 動かしたあと、「「○○」を「△△」の n 件中 m 番目に移動しました」と読み上げられます。

## キーボード操作

| キー                | 動作                                                                        |
| ------------------- | --------------------------------------------------------------------------- |
| Tab                 | ボードの中の、カード 1 枚に入ります（そのカードの移動ボタンにも止まります） |
| ↑ / ↓               | 列の中で、前後のカードへ                                                    |
| ← / →               | 隣の（カードのある）列の、同じ位置に近いカードへ                            |
| Alt + ← / → / ↑ / ↓ | フォーカス中のカードを動かす                                                |
| Space / Enter       | 移動先を選ぶ（もう一度押すと取り消し）                                      |
| Esc                 | 移動先の選択・ドラッグを取り消す                                            |

## 動かしたときの処理

カードを動かそうとすると、`onCardMove` が `{ value, from, to, index }` を受け取ります（`value` はカード、`from` / `to` は列の `value`、`index` は移動先の列の中の位置。動かすカードを除いた並びで数えた 0 始まり）。**断るときは、state を更新せずに `move.preventDefault()` を呼びます**。カードは動かず、「移動できませんでした」と読み上げられます。

```tsx
onCardMove={(move) => {
  if (!canMove(move.value, move.to)) {
    move.preventDefault() // 動かさない
    return
  }
  setBoard((b) => moveCard(b, move))
  save(move.value, move.to, move.index)
}}
```

- ボード全体の並びは、アプリの state（`KanbanBoard`。`{ 列の value: [カードの value, …] }`）そのものです。
- `moveCard(board, move, keyOf?)` は、移動を適用した新しい並びを返します（元の並びは変えません）。カードのデータの配列を並びに持つときは、`keyOf` で value を取り出します。
- サーバーへの保存が後で失敗したときは、アプリが並びを元に戻します。

## 読み取り専用・固定

- `Kanban` の `readonly` で、すべてのカードを動かせなくします（閲覧用）。
- `KanbanCard` の `locked` で、そのカードだけ動かせなくします（鍵のアイコンが出て、読み上げでは「移動できません」と伝わります）。
- 特定の列へ動かせないようにしたいときは、`onCardMove` で `preventDefault()` を呼びます。

## 列とカード

- `KanbanColumn` の `value` は列を識別する値（ボードの中で一意）、`heading` が見出しで、件数は自動で出ます。`actions` に、見出しの右へ置く操作（「＋ 追加」ボタンなど）を渡せます。カードがないときの表示は `empty` で変えられます。
- `KanbanCard` の `value` はカードを識別する値（ボードの中で一意）、`label` は読み上げと通知で使うカードの名前です（省略するとカードの文字）。
- 列の幅は、CSS 変数 `--jimble-kanban-column-width`（既定 18rem）、列の間隔は `--jimble-kanban-gap`（既定 1rem）で変えます。列が多いときは、ボードが横にスクロールします。

## カスタマイズ

内部の要素には `classNames` でクラスを足せます（元の `::part()` の代わり）。状態は data 属性で選べます: 列の `data-over`（ドラッグ中のカードが上にある）、カードの `data-moving`（移動先を選んでいる）・`data-dragging`（ドラッグ中）・`data-locked`。

## Do / Don't

::dos kanban

## API

::api Kanban,KanbanColumn,KanbanCard
