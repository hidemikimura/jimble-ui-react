import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { Annotation, Compartment, EditorState, Transaction, type Extension } from '@codemirror/state'
import { EditorView, keymap, lineNumbers as lineNumbersExtension, placeholder as placeholderExtension } from '@codemirror/view'
import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type FocusEvent,
  type FormEvent,
  type Ref,
} from 'react'
import { useTranslate } from '../../i18n'
import { cx } from '../../internal/cx'
import { warn } from '../../internal/env'
import { useFieldControl } from '../../internal/field-context'
import { useFormReset } from '../../internal/form-helpers'
import { textWrapClasses, toInvalid, type TextControlSize } from '../input/text-control'
import { highlight, theme, variableChips, variableCompletion } from './extensions'
import { isCode, loadLanguage, type CodeEditorLanguage } from './languages'
import { variableToken, type CodeEditorVariable } from './variables'

export type { CodeEditorLanguage } from './languages'
export type { CodeEditorVariable } from './variables'

export type CodeEditorSize = TextControlSize
export type CodeEditorPart = 'base' | 'editor' | 'variable' | 'unknown'

/** `ref` で受け取る命令的な API（元の要素のメソッドとプロパティ） */
export interface CodeEditorHandle {
  /** CodeMirror の EditorView（描画前・アンマウント後は null） */
  readonly view: EditorView | null
  /** 編集領域にフォーカスする */
  focus(): void
  /** カーソルの位置（選択中なら、その範囲を置き換えて）に変数を挿入し、エディタにフォーカスを戻す */
  insertVariable(name: string): void
}

type NativeDivProps = Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'ref' | 'defaultValue' | 'onChange' | 'onInput' | 'placeholder'
>

export interface CodeEditorProps extends NativeDivProps {
  /** 現在の値（制御）。undefined なら非制御 */
  value?: string
  /** 初期値（非制御）。フォームの reset でこの値に戻る */
  defaultValue?: string
  /** 利用者の編集・変数の挿入で値が変わった（元の input イベント）。value の変更では呼ばれない */
  onValueChange?: (value: string) => void
  /** 値を変えて、フォーカスが外れた（元の change イベント） */
  onCommit?: (value: string) => void
  /** フォーム送信の名前 */
  name?: string
  /** 送信先のフォームの id（エディタの外にあるフォームに結び付けるとき） */
  form?: string
  /** 必須（Field の required でも必須になる）。readOnly・disabled のときは検証しない */
  required?: boolean
  /** 編集できず、送信されない */
  disabled?: boolean
  /** 読み取り専用。送信対象・フォーカス可・変更不可 */
  readOnly?: boolean
  /** エラー表示にする（Field の中では自動で決まる） */
  invalid?: boolean
  /** 空のときに出す文字 */
  placeholder?: string
  /** 色分けする言語。既定は text */
  language?: CodeEditorLanguage
  /** 最小の行数（高さ）。既定は 6 */
  rows?: number
  /** 行番号を出す */
  lineNumbers?: boolean
  /** 挿入・補完できる変数 */
  variables?: readonly CodeEditorVariable[]
  /** 変数の開きの区切り。既定は `{{` */
  variablePrefix?: string
  /** 変数の閉じの区切り。既定は `}}` */
  variableSuffix?: string
  /** 左右の余白と文字の大きさ。既定は md */
  size?: CodeEditorSize
  /** 内部の要素に足すクラス（元の ::part() の代わり） */
  classNames?: Partial<Record<CodeEditorPart, string>>
  /** 命令的な API（view・focus・insertVariable） */
  ref?: Ref<CodeEditorHandle>
}

/** value から文書を差し替えた変更（onValueChange を呼ばない） */
const external = Annotation.define<boolean>()
const EMPTY_VARIABLES: readonly CodeEditorVariable[] = []
const DEFAULT_ROWS = 6

/** 編集領域のネイティブの input は止める（値の変化は onValueChange で伝える） */
const stopNativeInput = (event: FormEvent<HTMLDivElement>) => event.stopPropagation()
/** 送信用の textarea は、React の制御の警告を避けるためだけの onChange を持つ */
const noop = () => {}

/** 属性に合わせて差し替える CodeMirror の設定の区画 */
interface Compartments {
  language: Compartment
  editable: Compartment
  variables: Compartment
  phrases: Compartment
  lineNumbers: Compartment
  placeholder: Compartment
  content: Compartment
}
type ConfigurableKey = Exclude<keyof Compartments, 'language'>

/**
 * コード・テンプレートの編集欄（CodeMirror 6）。`{{name}}` の変数をチップで見せ、`{{` の入力か
 * Ctrl+Space で変数の候補を出す。`language` で HTML・JSON を色分けする。
 *
 * CodeMirror を含むので大きい。全部入りの入口には含まれず、`jimble-ui-react/code-editor` から import する。
 *
 * - 値は制御（`value` + `onValueChange`）と非制御（`defaultValue`）の両方に対応。外からの値の変更は、
 *   文書と違うときだけ反映する（入力中のカーソルが飛ばない）。外からの変更は元に戻す（Ctrl+Z）の履歴に入らない。
 * - `name` を付けると、隠した `<textarea>` で普通のフォーム送信に乗る（`required` の検証もこれで行う）。
 * - Field の中では、ラベル・ヒント・エラーを編集領域（`role="textbox"`）の `aria-labelledby` / `aria-describedby` に写す。
 * - Tab はエディタの外へ移る（インデントには使わない。フォーカスを閉じ込めない）。
 * - `ref` で `view`（EditorView）・`focus()`・`insertVariable(name)` を使える。
 *
 * @cssprop [--jimble-code-editor-max-height=20rem] - 高さの上限（超えるとスクロールする）
 * @cssprop [--jimble-code-editor-font-family=var(--jimble-font-mono)] - 字体（`language` が html・json のとき。text は本文の字体）
 * @cssprop [--jimble-code-editor-variable-bg=var(--jimble-color-surface-accent)] - 変数のチップの背景色
 * @cssprop [--jimble-code-editor-variable-fg=var(--jimble-color-text-accent)] - 変数のチップの文字色
 * @cssprop [--jimble-code-editor-variable-radius=var(--jimble-radius-sm)] - 変数のチップの角丸
 * @cssprop [--jimble-input-radius] / [--jimble-input-width] / [--jimble-input-bg] / [--jimble-input-fg] - 枠（入力欄と同じ）
 * @cssprop [--jimble-input-ring] / [--jimble-input-ring-focus] / [--jimble-input-ring-invalid] / [--jimble-input-placeholder]
 */
export function CodeEditor(props: CodeEditorProps) {
  const {
    value,
    defaultValue = '',
    onValueChange,
    onCommit,
    name,
    form,
    required,
    disabled = false,
    readOnly = false,
    invalid: invalidProp,
    placeholder,
    language = 'text',
    rows = DEFAULT_ROWS,
    lineNumbers = false,
    variables = EMPTY_VARIABLES,
    variablePrefix = '{{',
    variableSuffix = '}}',
    size = 'md',
    classNames,
    className,
    style,
    id,
    ref,
    onFocus,
    onBlur,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    ...rest
  } = props

  const t = useTranslate()
  const ctl = useFieldControl({
    id,
    required,
    describedBy: ariaDescribedBy,
    invalid: toInvalid(ariaInvalid, invalidProp),
  })

  const controlled = value !== undefined
  const [inner, setInner] = useState(defaultValue)
  // 制御モードで親が値を受け入れなかったとき、文書を value に戻すための再描画のきっかけ
  const [syncTick, setSyncTick] = useState(0)
  const current = controlled ? value : inner

  const rootRef = useRef<HTMLDivElement | null>(null)
  const editorRef = useRef<HTMLDivElement | null>(null)
  const formValueRef = useRef<HTMLTextAreaElement | null>(null)
  const viewRef = useRef<EditorView | null>(null)
  const valueAtFocus = useRef<string | null>(null)
  const compartments = useRef<Compartments | null>(null)
  compartments.current ??= {
    language: new Compartment(),
    editable: new Compartment(),
    variables: new Compartment(),
    phrases: new Compartment(),
    lineNumbers: new Compartment(),
    placeholder: new Compartment(),
    content: new Compartment(),
  }

  // CodeMirror のコールバック・命令的 API から最新の props を読むための参照
  const latest = useRef({ current, controlled, defaultValue, disabled, readOnly, variablePrefix, variableSuffix, onValueChange })
  latest.current = { current, controlled, defaultValue, disabled, readOnly, variablePrefix, variableSuffix, onValueChange }

  // ---- 属性に合わせて差し替える設定（同じ値なら同じ参照にして、差し替えを省く）----------
  const editableExt = useMemo<Extension>(
    () => [EditorView.editable.of(!disabled), EditorState.readOnly.of(readOnly || disabled)],
    [disabled, readOnly],
  )

  const variablesKey = JSON.stringify(variables)
  const variableClass = classNames?.variable
  const unknownClass = classNames?.unknown
  const variablesExt = useMemo<Extension>(() => {
    // 開きと閉じが同じ・空だと、閉じた変数の後ろを新しい変数の入力と見分けられず、補完が文書を壊す
    if (!variablePrefix || !variableSuffix || variablePrefix === variableSuffix) {
      warn('CodeEditor', 'variablePrefix と variableSuffix は、空でない、違う文字にしてください')
      return []
    }
    const options = {
      variables,
      prefix: variablePrefix,
      suffix: variableSuffix,
      unknownTitle: (variableName: string) => t('codeEditor.unknownVariable', { name: variableName }),
      classNames: { variable: variableClass, unknown: unknownClass },
    }
    return [variableChips(options), variableCompletion(options)]
    // variables は中身（variablesKey）で比べる（毎回新しい配列を渡されても、作り直さない）
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variablesKey, variablePrefix, variableSuffix, t, variableClass, unknownClass])

  // 文言は言語だけで決まる。変数と同じ区画にすると、言語が変わるたびに全体を描き直す
  const completionsPhrase = t('codeEditor.completions')
  const phrasesExt = useMemo<Extension>(
    () => EditorState.phrases.of({ Completions: completionsPhrase }),
    [completionsPhrase],
  )
  const lineNumbersExt = useMemo<Extension>(() => (lineNumbers ? lineNumbersExtension() : []), [lineNumbers])
  const placeholderExt = useMemo<Extension>(
    () => (placeholder ? placeholderExtension(placeholder) : []),
    [placeholder],
  )

  // 編集領域（role=textbox）の名前・説明・状態。Field のラベル・ヒント・エラーは同じ文書にあるので IDREF で結ぶ
  const contentId = `${ctl.id}-content`
  const labelId = ctl.field?.labelId
  const ariaLabelledBy = ariaLabelledByProp ?? (labelId ? (ariaLabel ? `${labelId} ${contentId}` : labelId) : undefined)
  const describedBy = ctl.controlProps['aria-describedby']
  const isRequired = ctl.controlProps.required === true
  const contentExt = useMemo<Extension>(() => {
    const attrs: Record<string, string> = { id: contentId }
    if (ariaLabel) attrs['aria-label'] = ariaLabel
    if (ariaLabelledBy) attrs['aria-labelledby'] = ariaLabelledBy
    if (describedBy) attrs['aria-describedby'] = describedBy
    if (ctl.invalid) attrs['aria-invalid'] = 'true'
    if (isRequired) attrs['aria-required'] = 'true'
    if (readOnly) attrs['aria-readonly'] = 'true'
    if (disabled) attrs['aria-disabled'] = 'true'
    return EditorView.contentAttributes.of(attrs)
  }, [contentId, ariaLabel, ariaLabelledBy, describedBy, ctl.invalid, isRequired, readOnly, disabled])

  const configured: Record<ConfigurableKey, Extension> = {
    editable: editableExt,
    variables: variablesExt,
    phrases: phrasesExt,
    lineNumbers: lineNumbersExt,
    placeholder: placeholderExt,
    content: contentExt,
  }
  const configuredRef = useRef(configured)
  configuredRef.current = configured
  // 今のエディタに反映済みの設定（参照が変わったものだけ差し替える）
  const applied = useRef<Partial<Record<ConfigurableKey, Extension>>>({})

  // ---- エディタの作成と破棄（StrictMode の付け直しでも、1 つだけ持つ）----------------------
  useLayoutEffect(() => {
    const parent = editorRef.current
    const parts = compartments.current
    if (!parent || !parts) return
    const exts = configuredRef.current
    applied.current = { ...exts }
    const view = new EditorView({
      parent,
      state: EditorState.create({
        doc: latest.current.current,
        extensions: [
          history(),
          // Tab は割り当てない（フォーカスを閉じ込めない。Tab で次の項目へ移る）
          keymap.of([...defaultKeymap, ...historyKeymap]),
          EditorView.lineWrapping,
          theme,
          highlight,
          parts.language.of([]),
          parts.editable.of(exts.editable),
          parts.variables.of(exts.variables),
          parts.phrases.of(exts.phrases),
          parts.lineNumbers.of(exts.lineNumbers),
          parts.placeholder.of(exts.placeholder),
          parts.content.of(exts.content),
          EditorView.updateListener.of((update) => {
            if (!update.docChanged || update.transactions.some((tr) => tr.annotation(external))) return
            const next = update.state.doc.toString()
            // CodeMirror の更新の途中なので、利用者のコールバックが insertVariable() などを呼べるよう、更新の後で伝える
            queueMicrotask(() => {
              if (latest.current.controlled) setSyncTick((n) => n + 1)
              else setInner(next)
              latest.current.onValueChange?.(next)
            })
          }),
        ],
      }),
    })
    viewRef.current = view
    return () => {
      view.destroy()
      if (viewRef.current === view) viewRef.current = null
    }
  }, [])

  // 属性の変化を、参照が変わった区画だけ差し替える（何も変わらなければ送らない）
  useLayoutEffect(() => {
    const view = viewRef.current
    const parts = compartments.current
    if (!view || !parts) return
    const keys = Object.keys(configured) as ConfigurableKey[]
    const changed = keys.filter((key) => applied.current[key] !== configured[key])
    if (!changed.length) return
    applied.current = { ...configured }
    view.dispatch({ effects: changed.map((key) => parts[key].reconfigure(configured[key])) })
  })

  // 外からの値（value・reset）を、文書と違うときだけ反映する（入力中のカーソルが飛ばない）
  useLayoutEffect(() => {
    const view = viewRef.current
    if (!view) return
    const doc = view.state.doc.toString()
    if (doc === current) return
    if (rootRef.current?.contains(document.activeElement)) valueAtFocus.current = current
    view.dispatch({
      changes: { from: 0, to: doc.length, insert: current },
      // プログラムからの変更は、元に戻す（Ctrl+Z）の履歴に入れない
      annotations: [external.of(true), Transaction.addToHistory.of(false)],
    })
  }, [current, syncTick])

  // 言語の色分けは、使う言語だけを使うときに読み込む
  useEffect(() => {
    let cancelled = false
    const parts = compartments.current
    loadLanguage(language).then(
      (extension) => {
        if (cancelled || !parts) return
        viewRef.current?.dispatch({ effects: parts.language.reconfigure(extension) })
      },
      (error: unknown) => {
        // 読み込めなくても（通信の失敗など）、色分けなしで編集できる
        warn('CodeEditor', `language="${language}" の色分けを読み込めませんでした: ${String(error)}`)
      },
    )
    return () => {
      cancelled = true
    }
  }, [language])

  // ---- 検証とフォーム -------------------------------------------------------------------
  // 最初・値の変化・必須などの変化のたびに検証し直す（表示は触れた後だけ）
  const evaluate = ctl.onValueChange
  useEffect(() => {
    if (formValueRef.current) evaluate(formValueRef.current, current)
  }, [evaluate, current, isRequired, readOnly, disabled])

  useFormReset(
    formValueRef,
    (el) => el.form,
    (el) => {
      const { controlled: isControlled, defaultValue: initial, current: shown } = latest.current
      if (isControlled) el.value = shown
      else setInner(initial)
    },
  )

  // ---- 命令的 API ------------------------------------------------------------------------
  useImperativeHandle(
    ref,
    () => ({
      get view() {
        return viewRef.current
      },
      focus() {
        viewRef.current?.focus()
      },
      insertVariable(variableName: string) {
        const view = viewRef.current
        const { disabled: isDisabled, readOnly: isReadOnly, variablePrefix: prefix, variableSuffix: suffix } = latest.current
        if (!view || isDisabled || isReadOnly) return
        const token = variableToken(variableName, prefix, suffix)
        const { from, to } = view.state.selection.main
        // エディタの外（メニュー）から呼ばれたときも、挿入の前の値を「フォーカスしたときの値」にする（onCommit のため）
        valueAtFocus.current ??= view.state.doc.toString()
        view.dispatch({
          changes: { from, to, insert: token },
          selection: { anchor: from + token.length },
          userEvent: 'input.variable',
          scrollIntoView: true,
        })
        // メニューから呼ばれると、メニューはこの後でトリガーにフォーカスを戻す。呼び出し元の処理が終わってから戻す
        queueMicrotask(() => viewRef.current?.focus())
      },
    }),
    [],
  )

  // ---- フォーカス（onCommit と「触れた」） -----------------------------------------------
  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    valueAtFocus.current ??= viewRef.current?.state.doc.toString() ?? current
    onFocus?.(event)
  }
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    onBlur?.(event)
    // 候補の一覧などへの一時的な移動を除くため、フォーカスの移動が終わってから確かめる
    setTimeout(() => {
      const root = rootRef.current
      if (!root || root.contains(document.activeElement)) return
      const doc = viewRef.current?.state.doc.toString() ?? latest.current.current
      if (formValueRef.current) ctl.touch(formValueRef.current, doc)
      const before = valueAtFocus.current
      valueAtFocus.current = null
      if (before !== null && before !== doc) onCommit?.(doc)
    })
  }
  const handleInvalid = (event: FormEvent<HTMLTextAreaElement>) => ctl.onInvalid(event)

  const font = isCode(language)
    ? 'jb:[--_font:var(--jimble-code-editor-font-family,var(--_t-font-mono))]'
    : 'jb:[--_font:var(--_t-font-sans)]'
  const rootStyle = { '--_rows': Math.max(1, rows), ...style } as CSSProperties

  return (
    <div
      {...rest}
      ref={rootRef}
      data-jimble="code-editor"
      data-part="base"
      data-invalid={ctl.invalid || undefined}
      data-touched={ctl.touched || undefined}
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      data-language={language}
      className={textWrapClasses(
        size,
        ctl.invalid,
        'jb:px-0!',
        font,
        'jb:data-disabled:cursor-not-allowed jb:data-disabled:opacity-50 jb:data-disabled:bg-surface-sunken',
        classNames?.base,
        className,
      )}
      style={rootStyle}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onInput={stopNativeInput}
    >
      <div ref={editorRef} data-part="editor" className={cx('jb:flex jb:min-w-0 jb:flex-1', classNames?.editor)} />
      {/* フォーム送信と必須の検証のための、見えない textarea。フォーカスされたら（ラベルのクリックなど）編集領域へ移す */}
      <textarea
        ref={formValueRef}
        id={ctl.id}
        name={name}
        form={form}
        value={current}
        onChange={noop}
        required={isRequired || undefined}
        readOnly={readOnly}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        data-part="form-value"
        className="jb:sr-only"
        onFocus={() => viewRef.current?.focus()}
        onInvalid={handleInvalid}
      />
    </div>
  )
}
