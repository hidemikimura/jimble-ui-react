// 画面の例: 入力フォーム（元: theme-lab/src/pages/forms.ts）。入力部品と、必須・エラー・無効の見え方を確認する
import { useRef, type CSSProperties } from 'react'
import {
  Breadcrumb,
  BreadcrumbItem,
  Button,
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
  PageHeader,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Textarea,
  toast,
  type DualListboxItem,
  type FieldValidator,
} from '@hidemikimura/jimble-ui-react'
// コードエディタは CodeMirror を使うので、別の入口から読み込む
import { CodeEditor, type CodeEditorVariable } from '@hidemikimura/jimble-ui-react/code-editor'
import type { PageProps } from '../routes'
import { renderRouterLink } from './sample/links'

const PREFS = ['北海道', '東京都', '神奈川県', '愛知県', '大阪府', '京都府', '福岡県', '沖縄県']
const MAX_FILE_SIZE = 5 * 1024 * 1024
const MAIL_TEMPLATE = '{{customer_name}} 様\nご注文（{{order_id}}）を承りました。'
const MAIL_VARIABLES: readonly CodeEditorVariable[] = [
  { name: 'customer_name', label: '顧客名' },
  { name: 'order_id', label: '注文番号', description: '#10001 の形式' },
  { name: 'shop_url', label: 'ショップの URL' },
]
const ROLES: readonly DualListboxItem[] = [
  { value: 'admin', label: '管理者' },
  { value: 'editor', label: '編集者' },
  { value: 'viewer', label: '閲覧者' },
  { value: 'billing', label: '請求担当' },
]
const DUAL_LISTBOX_STYLE = { '--jimble-dual-listbox-height': '10rem' } as CSSProperties
const NARROW_FIELD_STYLE: CSSProperties = { marginTop: '1rem', maxWidth: '24rem' }
const SPACED_STYLE: CSSProperties = { marginTop: '1rem' }

/** 社用アドレス（@example.com）だけを受け付ける */
const validateCompanyEmail: FieldValidator = (v) =>
  String(v).endsWith('@example.com') ? null : '社用アドレス（@example.com）を入力してください。'

export function Forms(_props: PageProps) {
  const formRef = useRef<HTMLFormElement>(null)

  // 「エラー表示を確認」: フォームを検証する。invalid が起きた部品は、Field にエラーを表示する
  const showAllErrors = () => {
    formRef.current?.checkValidity()
  }

  return (
    <>
      <PageHeader
        heading="顧客の登録"
        description="入力部品と、エラーの見え方を確認するページです。"
        breadcrumb={
          <Breadcrumb renderLink={renderRouterLink}>
            <BreadcrumbItem href="/">ホーム</BreadcrumbItem>
            <BreadcrumbItem>顧客の登録</BreadcrumbItem>
          </Breadcrumb>
        }
        actions={
          <>
            <Button onClick={showAllErrors}>エラー表示を確認</Button>
            <Button variant="primary" onClick={() => toast.success('登録しました')}>
              登録
            </Button>
          </>
        }
      />

      <form ref={formRef} className="stack section" onSubmit={(e) => e.preventDefault()}>
        <Card header={<h3>基本情報</h3>}>
          <div className="grid-2">
            <Field label="氏名" required hint="姓と名の間は空けなくて構いません">
              <Input name="name" autoComplete="name" placeholder="山田 太郎" />
            </Field>
            <Field label="フリガナ" required>
              <Input name="kana" placeholder="ヤマダ タロウ" />
            </Field>
            <Field label="メールアドレス" required hint="社用アドレスを入力してください" validate={validateCompanyEmail}>
              <Input type="email" name="email" autoComplete="email" defaultValue="taro@gmail.com" />
            </Field>
            <Field label="電話番号" hint="ハイフンなし">
              <Input type="tel" name="tel" autoComplete="tel" prefix={<span>☎</span>} />
            </Field>
            <Field label="都道府県" required>
              <Combobox name="pref" placeholder="入力して絞り込み" clearable>
                {PREFS.map((p) => (
                  <ComboboxOption key={p} value={p}>
                    {p}
                  </ComboboxOption>
                ))}
              </Combobox>
            </Field>
            <Field label="契約プラン" required>
              <Select name="plan" placeholder="選択してください">
                <Option value="free">無料</Option>
                <Option value="pro">Pro</Option>
                <Option value="ent">Enterprise</Option>
                <Option value="x" disabled>
                  Legacy（提供終了）
                </Option>
              </Select>
            </Field>
          </div>
          <Field label="備考" hint="社内メモ（顧客には見えません）" style={SPACED_STYLE}>
            <Textarea name="note" rows={3} autosize />
          </Field>
          <Field label="通知メールの本文" hint="{{ で変数を補完できます" style={SPACED_STYLE}>
            <CodeEditor name="mail" rows={4} defaultValue={MAIL_TEMPLATE} variables={MAIL_VARIABLES} />
          </Field>
        </Card>

        <Card header={<h3>設定</h3>}>
          <div className="grid-2">
            <div className="stack">
              <Switch name="notify" defaultChecked>
                通知メールを受け取る
              </Switch>
              <Switch name="beta" disabled>
                ベータ機能（無効）
              </Switch>
              <Checkbox name="agree" defaultChecked>
                利用規約に同意する
              </Checkbox>
              <Checkbox name="news">お知らせを受け取る</Checkbox>
              <Checkbox name="disabled" disabled>
                選べない項目
              </Checkbox>
            </div>
            <Field label="請求サイクル" required>
              <RadioGroup name="cycle" defaultValue="monthly">
                <Radio value="monthly">月払い</Radio>
                <Radio value="yearly">年払い</Radio>
                <Radio value="none" disabled>
                  請求なし（無効）
                </Radio>
              </RadioGroup>
            </Field>
          </div>
        </Card>

        <Card header={<h3>日付・色・担当者</h3>}>
          <div className="grid-2">
            <Field label="契約日" required>
              <DateInput name="start" defaultValue="2026-09-30" />
            </Field>
            <Field label="キャンペーン期間">
              <DateInput name="period" range months={2} />
            </Field>
            <Field label="開始日時">
              <DateInput name="startAt" time defaultValue="2026-10-01T09:00" />
            </Field>
            <Field label="テーマ色">
              <ColorInput name="color" defaultValue="#4f46e5" />
            </Field>
            <Field label="担当者（複数）" hint="入力して追加もできます">
              <Combobox name="owners" multiple creatable reorderable defaultValue={['sato', 'suzuki']}>
                <ComboboxOption value="sato">佐藤 花子</ComboboxOption>
                <ComboboxOption value="suzuki">鈴木 一郎</ComboboxOption>
                <ComboboxOption value="takahashi">高橋 健</ComboboxOption>
              </Combobox>
            </Field>
            <Field label="添付ファイル">
              <FileInput name="files" multiple accept=".pdf,image/*" maxSize={MAX_FILE_SIZE} />
            </Field>
          </div>
        </Card>

        <Card header={<h3>権限</h3>}>
          <Field label="付与する権限">
            <DualListbox
              name="roles"
              options={ROLES}
              defaultValue={['viewer']}
              moveAll
              reorderable
              style={DUAL_LISTBOX_STYLE}
            />
          </Field>
          <Field label="無効な入力欄" error="サーバーのエラー: この値は使われています" style={NARROW_FIELD_STYLE}>
            <Input defaultValue="admin" />
          </Field>
          <Field label="無効化した入力欄" style={NARROW_FIELD_STYLE}>
            <Input defaultValue="編集できません" disabled />
          </Field>
        </Card>
      </form>
    </>
  )
}
