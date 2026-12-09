import { Input } from '../../src'

export const title = 'Input'

export default function InputDemo() {
  return (
    <>
      <h3>サイズ（sm 32px / md 36px / lg 40px）</h3>
      <div className="pg-row">
        <Input aria-label="小" size="sm" placeholder="小" />
        <Input aria-label="中" placeholder="中（既定）" />
        <Input aria-label="大" size="lg" placeholder="大" />
      </div>
      <h3>種類（type）</h3>
      <div className="pg-row">
        <Input aria-label="メール" type="email" placeholder="taro@example.com" />
        <Input aria-label="パスワード" type="password" placeholder="8 文字以上" minLength={8} />
        <Input aria-label="検索" type="search" placeholder="キーワード" />
        <Input aria-label="数量" type="number" min={0} max={99} defaultValue="1" />
      </div>
      <h3>前後の装飾（prefix / suffix）</h3>
      <div className="pg-row">
        <Input aria-label="金額" type="number" placeholder="0" prefix={<span aria-hidden="true">¥</span>} suffix="円" />
        <Input aria-label="ウェブサイト" placeholder="example.com" prefix="https://" />
      </div>
      <h3>無効・読み取り専用・エラー</h3>
      <div className="pg-row">
        <Input aria-label="無効" disabled defaultValue="変更できません" />
        <Input aria-label="読み取り専用" readOnly defaultValue="コピーはできます" />
        <Input aria-label="エラー" invalid defaultValue="誤り" />
      </div>
      <h3>カスタマイズ（CSS 変数）</h3>
      <div className="pg-row">
        <Input
          aria-label="狭くて丸い入力欄"
          placeholder="狭くて丸い"
          style={
            {
              '--jimble-input-width': '12rem',
              '--jimble-input-radius': '9999px',
              '--jimble-input-ring-focus': '#0f766e',
            } as React.CSSProperties
          }
        />
      </div>
    </>
  )
}
