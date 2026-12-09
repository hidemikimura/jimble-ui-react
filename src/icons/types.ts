/** アイコンの定義。`body` は svg の中身（信頼できる静的な文字列だけを入れる） */
export interface IconDef {
  name: string
  viewBox: string
  fill: string
  body: string
}
