// 部品自身の検証メッセージ（色の形式・アップロード中など）と、Field の validate の結果を
// 1 つのネイティブ要素の setCustomValidity にまとめるための小さな道具（公開 API ではない）。
//
// useFieldControl の evaluate は、Field の中では `el.setCustomValidity(validate の結果)` を呼ぶので、
// 部品が先に付けたメッセージが上書きされてしまう。ここで包んだ要素を渡すと、
// 「部品のメッセージ（あれば優先） → Field の validate の結果」の順で付く。

type Validatable = HTMLInputElement

/**
 * `el` を包んだ検証用の対象を返す。`ownMessage` が空でなければ、それを customError として付ける。
 * 戻り値は useFieldControl の `onValueChange` / `touch` にそのまま渡す。
 */
export function withOwnValidity(el: Validatable, ownMessage: string): Validatable {
  let fieldMessage = ''
  const apply = () => el.setCustomValidity(ownMessage || fieldMessage)
  apply()
  const target = {
    get value() {
      return el.value
    },
    get validity() {
      return el.validity
    },
    get validationMessage() {
      return el.validationMessage
    },
    setCustomValidity(message: string) {
      fieldMessage = message
      apply()
    },
  }
  return target as unknown as Validatable
}
