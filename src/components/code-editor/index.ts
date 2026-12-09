// コードエディタ（CodeMirror 6）。重いので全部入り（src/index.ts）には入れず、別の入口から公開する
export { CodeEditor } from './CodeEditor'
export type {
  CodeEditorProps,
  CodeEditorHandle,
  CodeEditorSize,
  CodeEditorPart,
  CodeEditorLanguage,
  CodeEditorVariable,
} from './CodeEditor'
export { filterVariables, findVariables, variableQuery, variableToken } from './variables'
export type { VariableMatch } from './variables'
