import { useState, type FormEvent } from 'react'
import { Button, Field } from '../../src'
// 入口（src/index.ts）への追加は統合時に行うため、部品のフォルダから直接読み込む
import { Combobox, ComboboxOption, type ComboboxItem } from '../../src'

export const title = 'Combobox'

// 入力から候補を取得する例のデータ（実際のアプリでは、サーバーに問い合わせる）
const USERS = [
  { value: '1', label: '佐藤 花子', yomi: 'さとう はなこ' },
  { value: '2', label: '鈴木 一郎', yomi: 'すずき いちろう' },
  { value: '3', label: '高橋 健', yomi: 'たかはし けん' },
  { value: '4', label: '田中 美咲', yomi: 'たなか みさき' },
  { value: '5', label: '佐々木 拓也', yomi: 'ささき たくや' },
]
const LOAD_WAIT_MS = 400
const CREATE_WAIT_MS = 300
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** signal を渡すと、古い検索は中止される（fetch(url, { signal }) と同じ） */
async function loadUsers(query: string, signal: AbortSignal): Promise<ComboboxItem[]> {
  await wait(LOAD_WAIT_MS) // 通信の待ち時間の代わり
  if (signal.aborted) return []
  const q = query.trim()
  return USERS.filter((u) => u.label.includes(q) || u.yomi.includes(q)).map(({ value, label }) => ({ value, label }))
}

/** 登録 API の代わり。null を返すと追加しない */
async function createClient(text: string): Promise<ComboboxItem> {
  await wait(CREATE_WAIT_MS)
  return { value: `new-${text}`, label: text }
}

function useSubmitted(serialize: (form: HTMLFormElement) => string) {
  const [submitted, setSubmitted] = useState('')
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(serialize(event.currentTarget))
  }
  return { submitted, onSubmit, onReset: () => setSubmitted('') }
}

export default function ComboboxDemo() {
  const single = useSubmitted((f) => JSON.stringify(Object.fromEntries(new FormData(f))))
  const multi = useSubmitted((f) => JSON.stringify(new FormData(f).getAll('pref')))
  return (
    <>
      {/* 基本（Field と組み合わせる） */}
      <div className="pg-stack">
        <Field label="都道府県" hint="読み（ひらがな）でも絞り込めます">
          <Combobox name="pref" placeholder="入力して絞り込み" clearable>
            <ComboboxOption value="hokkaido" keywords="ほっかいどう">
              北海道
            </ComboboxOption>
            <ComboboxOption value="tokyo" keywords="とうきょう tokyo">
              東京都
            </ComboboxOption>
            <ComboboxOption value="kyoto" keywords="きょうと kyoto">
              京都府
            </ComboboxOption>
            <ComboboxOption value="osaka" keywords="おおさか osaka">
              大阪府
            </ComboboxOption>
            <ComboboxOption value="fukuoka" keywords="ふくおか fukuoka">
              福岡県
            </ComboboxOption>
            <ComboboxOption value="okinawa" keywords="おきなわ" disabled>
              沖縄県（準備中）
            </ComboboxOption>
          </Combobox>
        </Field>
        <Field label="担当者" required>
          <Combobox name="owner" defaultValue="suzuki">
            <ComboboxOption value="sato" keywords="さとう">
              佐藤 花子
            </ComboboxOption>
            <ComboboxOption value="suzuki" keywords="すずき">
              鈴木 一郎
            </ComboboxOption>
            <ComboboxOption value="takahashi" keywords="たかはし">
              高橋 健
            </ComboboxOption>
          </Combobox>
        </Field>
      </div>

      {/* 複数選択（multiple） */}
      <form className="pg-stack" onSubmit={multi.onSubmit} onReset={multi.onReset}>
        <Field label="対応エリア" hint="選ぶと × 付きで並びます。空の入力で Backspace を押すと最後の項目を外せます" required>
          <Combobox name="pref" multiple defaultValue={['tokyo', 'osaka']} placeholder="都道府県を選択">
            <ComboboxOption value="hokkaido" keywords="ほっかいどう">
              北海道
            </ComboboxOption>
            <ComboboxOption value="tokyo" keywords="とうきょう tokyo">
              東京都
            </ComboboxOption>
            <ComboboxOption value="kyoto" keywords="きょうと kyoto">
              京都府
            </ComboboxOption>
            <ComboboxOption value="osaka" keywords="おおさか osaka">
              大阪府
            </ComboboxOption>
            <ComboboxOption value="fukuoka" keywords="ふくおか fukuoka">
              福岡県
            </ComboboxOption>
          </Combobox>
        </Field>
        <div className="pg-row">
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </div>
        <output aria-live="polite">{multi.submitted}</output>
      </form>

      {/* 一覧にない値の追加（creatable） */}
      <div className="pg-stack">
        <Field label="タグ" hint="一覧にない語を入力すると「追加」が出ます">
          <Combobox name="tags" multiple creatable defaultValue={['design']} placeholder="タグを入力">
            <ComboboxOption value="design">デザイン</ComboboxOption>
            <ComboboxOption value="bug">バグ</ComboboxOption>
            <ComboboxOption value="docs">ドキュメント</ComboboxOption>
          </Combobox>
        </Field>
        <Field label="取引先" hint="なければその場で登録（この例では待ち時間を模擬）">
          <Combobox name="client" creatable create={createClient}>
            <ComboboxOption value="c1">株式会社サンプル</ComboboxOption>
            <ComboboxOption value="c2">有限会社テスト</ComboboxOption>
          </Combobox>
        </Field>
      </div>

      {/* 入力から候補を取得する（load） */}
      <Field label="担当者" hint="名前や読みの一部を入力してください（例: さ）">
        <Combobox name="owner" placeholder="名前を検索" clearable load={loadUsers} />
      </Field>

      {/* 候補のグループ分け（group） */}
      <Field label="都市" hint="見出しごとにまとまります。矢印キーは見出しを飛ばして候補を移動します">
        <Combobox name="city" placeholder="都市を選択">
          <ComboboxOption value="tokyo" group="関東" keywords="とうきょう">
            東京
          </ComboboxOption>
          <ComboboxOption value="osaka" group="関西" keywords="おおさか">
            大阪
          </ComboboxOption>
          <ComboboxOption value="yokohama" group="関東" keywords="よこはま">
            横浜
          </ComboboxOption>
          <ComboboxOption value="kyoto" group="関西" keywords="きょうと">
            京都
          </ComboboxOption>
          <ComboboxOption value="sapporo" group="北海道" keywords="さっぽろ">
            札幌
          </ComboboxOption>
          <ComboboxOption value="other">その他</ComboboxOption>
        </Combobox>
      </Field>

      {/* 上限と並べ替え（maxItems・reorderable） */}
      <Field
        label="担当者（優先順）"
        hint="最大 3 名。チップにフォーカス（入力欄で ←）して Alt + ← → で並べ替え、Delete で削除。ドラッグでも並べ替えられます"
      >
        <Combobox
          name="owners"
          multiple
          reorderable
          maxItems={3}
          defaultValue={['sato', 'suzuki', 'takahashi']}
          placeholder="担当者を追加"
        >
          <ComboboxOption value="sato" keywords="さとう">
            佐藤 花子
          </ComboboxOption>
          <ComboboxOption value="suzuki" keywords="すずき">
            鈴木 一郎
          </ComboboxOption>
          <ComboboxOption value="takahashi" keywords="たかはし">
            高橋 健
          </ComboboxOption>
          <ComboboxOption value="tanaka" keywords="たなか">
            田中 美咲
          </ComboboxOption>
        </Combobox>
      </Field>

      {/* フォームの送信とリセット */}
      <form className="pg-stack" onSubmit={single.onSubmit} onReset={single.onReset}>
        <Field label="国" required>
          <Combobox name="country" match="starts-with">
            <ComboboxOption value="jp" keywords="にほん にっぽん japan">
              日本
            </ComboboxOption>
            <ComboboxOption value="us" keywords="あめりか べいこく america">
              アメリカ
            </ComboboxOption>
            <ComboboxOption value="fr" keywords="ふらんす france">
              フランス
            </ComboboxOption>
            <ComboboxOption value="de" keywords="どいつ germany">
              ドイツ
            </ComboboxOption>
          </Combobox>
        </Field>
        <div className="pg-row">
          <Button type="submit" variant="primary">
            送信
          </Button>
          <Button type="reset">リセット</Button>
        </div>
        <output aria-live="polite">{single.submitted}</output>
      </form>
    </>
  )
}
