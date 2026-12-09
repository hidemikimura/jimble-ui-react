// 入力部品を、状態ごと(通常・入力済み・無効・読み取り専用・エラー)に並べる。色の確認用。
// 各部品の見出し(id)は、「部品一覧」の目次から飛ぶために使う。
// 元の control-states.ts は、hover・focus を属性で固定して見せることはしていない（実際に操作して確かめる）。
import type { ReactNode } from 'react'
import {
  Card,
  Checkbox,
  ColorInput,
  Combobox,
  ComboboxOption,
  DateInput,
  DualListbox,
  Field,
  FileInput,
  Input,
  Option,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Textarea,
} from '@hidemikimura/jimble-ui-react'

const PREFS = ['北海道', '東京都', '神奈川県', '愛知県', '大阪府', '京都府']
const selectOptions = () =>
  PREFS.map((p) => (
    <Option key={p} value={p}>
      {p}
    </Option>
  ))
const comboOptions = () =>
  PREFS.map((p) => (
    <ComboboxOption key={p} value={p}>
      {p}
    </ComboboxOption>
  ))
const DUAL_OPTIONS = PREFS.map((p) => ({ value: p, label: p }))

const ERROR = '入力内容を確認してください'
const PICK = '選択してください'

/** 状態ごとの 1 マス。ラベルが状態の名前になる(エラーのときは、メッセージも出る) */
function Cell({ state, error, children }: { state: string; error?: string; children: ReactNode }) {
  return (
    <Field label={state} error={error}>
      {children}
    </Field>
  )
}

/** 部品ごとのカード（見出しの id は目次から飛ぶ先） */
function Family({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <Card className="section" id={id} header={<h3>{title}</h3>}>
      <div className="states">{children}</div>
    </Card>
  )
}

export const CONTROL_SECTIONS: [id: string, title: string][] = [
  ['st-input', 'Input'],
  ['st-textarea', 'Textarea'],
  ['st-select', 'Select'],
  ['st-combobox', 'Combobox'],
  ['st-date', 'Date Input'],
  ['st-color', 'Color Input'],
  ['st-file', 'File Input'],
  ['st-check', 'Checkbox・Switch'],
  ['st-radio', 'Radio Group'],
  ['st-dual', 'Dual Listbox'],
]

function InputStates() {
  return (
    <Family id="st-input" title="Input（テキスト入力）">
      <Cell state="通常">
        <Input placeholder="山田 太郎" />
      </Cell>
      <Cell state="入力済み">
        <Input defaultValue="山田 太郎" />
      </Cell>
      <Cell state="無効">
        <Input defaultValue="山田 太郎" disabled />
      </Cell>
      <Cell state="読み取り専用">
        <Input defaultValue="山田 太郎" readOnly />
      </Cell>
      <Cell state="エラー" error={ERROR}>
        <Input defaultValue="山田" />
      </Cell>
      <Cell state="前後の要素">
        <Input defaultValue="1200" prefix={<span>¥</span>} suffix={<span>円</span>} />
      </Cell>
      <Cell state="パスワード">
        <Input type="password" defaultValue="secret123" />
      </Cell>
      <Cell state="サイズ（小）">
        <Input size="sm" placeholder="小" />
      </Cell>
      <Cell state="サイズ（大）">
        <Input size="lg" placeholder="大" />
      </Cell>
    </Family>
  )
}

function TextareaStates() {
  return (
    <Family id="st-textarea" title="Textarea（複数行）">
      <Cell state="通常">
        <Textarea rows={2} placeholder="メモ" />
      </Cell>
      <Cell state="入力済み">
        <Textarea rows={2} defaultValue={'1 行目\n2 行目'} />
      </Cell>
      <Cell state="無効">
        <Textarea rows={2} defaultValue="編集できません" disabled />
      </Cell>
      <Cell state="読み取り専用">
        <Textarea rows={2} defaultValue="読むだけです" readOnly />
      </Cell>
      <Cell state="エラー" error={ERROR}>
        <Textarea rows={2} defaultValue="短い" />
      </Cell>
    </Family>
  )
}

function SelectStates() {
  return (
    <Family id="st-select" title="Select（選択）">
      <Cell state="通常">
        <Select placeholder="選択してください">{selectOptions()}</Select>
      </Cell>
      <Cell state="選択済み">
        <Select defaultValue="東京都">{selectOptions()}</Select>
      </Cell>
      <Cell state="無効">
        <Select defaultValue="東京都" disabled>
          {selectOptions()}
        </Select>
      </Cell>
      <Cell state="エラー" error={PICK}>
        <Select placeholder="選択してください">{selectOptions()}</Select>
      </Cell>
    </Family>
  )
}

function ComboboxStates() {
  return (
    <Family id="st-combobox" title="Combobox（検索して選ぶ）">
      <Cell state="通常">
        <Combobox placeholder="入力して絞り込み">{comboOptions()}</Combobox>
      </Cell>
      <Cell state="選択済み">
        <Combobox defaultValue="東京都" clearable>
          {comboOptions()}
        </Combobox>
      </Cell>
      <Cell state="複数選択">
        <Combobox multiple defaultValue={['東京都', '大阪府']}>
          {comboOptions()}
        </Combobox>
      </Cell>
      <Cell state="無効">
        <Combobox defaultValue="東京都" disabled>
          {comboOptions()}
        </Combobox>
      </Cell>
      <Cell state="読み取り専用">
        <Combobox defaultValue="東京都" readOnly>
          {comboOptions()}
        </Combobox>
      </Cell>
      <Cell state="エラー" error={PICK}>
        <Combobox placeholder="入力して絞り込み">{comboOptions()}</Combobox>
      </Cell>
    </Family>
  )
}

function DateStates() {
  return (
    <Family id="st-date" title="Date Input（日付）">
      <Cell state="通常">
        <DateInput />
      </Cell>
      <Cell state="入力済み">
        <DateInput defaultValue="2026-10-08" />
      </Cell>
      <Cell state="期間">
        <DateInput range defaultValue="2026-10-01/2026-10-15" />
      </Cell>
      <Cell state="日時">
        <DateInput time defaultValue="2026-10-08T14:30" />
      </Cell>
      <Cell state="無効">
        <DateInput defaultValue="2026-10-08" disabled />
      </Cell>
      <Cell state="読み取り専用">
        <DateInput defaultValue="2026-10-08" readOnly />
      </Cell>
      <Cell state="エラー" error="期限を過ぎています">
        <DateInput defaultValue="2026-10-08" />
      </Cell>
    </Family>
  )
}

function ColorStates() {
  return (
    <Family id="st-color" title="Color Input（色）">
      <Cell state="通常">
        <ColorInput defaultValue="#4f46e5" />
      </Cell>
      <Cell state="無効">
        <ColorInput defaultValue="#4f46e5" disabled />
      </Cell>
      <Cell state="読み取り専用">
        <ColorInput defaultValue="#4f46e5" readOnly />
      </Cell>
      <Cell state="エラー" error="コントラストが足りません">
        <ColorInput defaultValue="#ffffff" />
      </Cell>
    </Family>
  )
}

function FileStates() {
  return (
    <Family id="st-file" title="File Input（ファイル）">
      <Cell state="通常">
        <FileInput multiple />
      </Cell>
      <Cell state="無効">
        <FileInput disabled />
      </Cell>
      <Cell state="エラー" error="ファイルを選んでください">
        <FileInput />
      </Cell>
    </Family>
  )
}

function CheckStates() {
  return (
    <Family id="st-check" title="Checkbox・Switch">
      <div className="stack">
        <Checkbox>オフ</Checkbox>
        <Checkbox defaultChecked>オン</Checkbox>
        <Checkbox indeterminate>一部</Checkbox>
        <Checkbox disabled>無効</Checkbox>
        <Checkbox disabled defaultChecked>
          無効（オン）
        </Checkbox>
      </div>
      <div className="stack">
        <Switch>オフ</Switch>
        <Switch defaultChecked>オン</Switch>
        <Switch disabled>無効</Switch>
        <Switch disabled defaultChecked>
          無効（オン）
        </Switch>
      </div>
      <Cell state="エラー" error="同意が必要です">
        <Checkbox>利用規約に同意する</Checkbox>
      </Cell>
    </Family>
  )
}

function RadioStates() {
  return (
    <Family id="st-radio" title="Radio Group（ラジオ）">
      <Cell state="通常">
        <RadioGroup defaultValue="a">
          <Radio value="a">月払い</Radio>
          <Radio value="b">年払い</Radio>
        </RadioGroup>
      </Cell>
      <Cell state="一部が無効">
        <RadioGroup defaultValue="a">
          <Radio value="a">月払い</Radio>
          <Radio value="b" disabled>
            年払い（無効）
          </Radio>
        </RadioGroup>
      </Cell>
      <Cell state="横並び">
        <RadioGroup defaultValue="a" orientation="horizontal">
          <Radio value="a">はい</Radio>
          <Radio value="b">いいえ</Radio>
        </RadioGroup>
      </Cell>
      <Cell state="エラー" error={PICK}>
        <RadioGroup>
          <Radio value="a">月払い</Radio>
          <Radio value="b">年払い</Radio>
        </RadioGroup>
      </Cell>
    </Family>
  )
}

function DualStates() {
  return (
    <Family id="st-dual" title="Dual Listbox（左右の選択）">
      <Cell state="通常">
        <DualListbox options={DUAL_OPTIONS} defaultValue={['東京都']} />
      </Cell>
      <Cell state="並べ替え・無効">
        <DualListbox options={DUAL_OPTIONS} reorderable disabled defaultValue={['東京都', '大阪府']} />
      </Cell>
    </Family>
  )
}

export function ControlStates() {
  return (
    <>
      <InputStates />
      <TextareaStates />
      <SelectStates />
      <ComboboxStates />
      <DateStates />
      <ColorStates />
      <FileStates />
      <CheckStates />
      <RadioStates />
      <DualStates />
    </>
  )
}
