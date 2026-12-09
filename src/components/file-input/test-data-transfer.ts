// テスト専用: jsdom に無い DataTransfer の最小限の代替。
// `files` は jsdom の本物の FileList（input.files に代入でき、FormData にも入る）を返す。
import { createRequire } from 'node:module'

interface IdlUtils {
  implForWrapper(wrapper: unknown): unknown
}
const require = createRequire(import.meta.url)
const idlUtils = require('jsdom/lib/generated/idl/utils.js') as IdlUtils

/** jsdom の本物の FileList を作る */
export function createFileList(files: readonly File[]): FileList {
  const input = document.createElement('input')
  input.type = 'file'
  const list = input.files!
  const impl = idlUtils.implForWrapper(list) as unknown[]
  for (const f of files) impl.push(idlUtils.implForWrapper(f))
  return list
}

class TestDataTransfer {
  private readonly list: File[] = []
  readonly items = {
    add: (file: File) => {
      this.list.push(file)
    },
  }
  get files(): FileList {
    return createFileList(this.list)
  }
}

/** window.DataTransfer が無ければ入れる。戻り値で元に戻す */
export function installDataTransfer(): () => void {
  const g = globalThis as { DataTransfer?: unknown }
  if (g.DataTransfer) return () => {}
  g.DataTransfer = TestDataTransfer
  return () => {
    delete g.DataTransfer
  }
}

/** drop / dragenter に渡す dataTransfer（ファイルのみ。webkitGetAsEntry は無い環境） */
export function filesTransfer(files: readonly File[]) {
  return {
    types: ['Files'],
    files: createFileList(files),
    items: files.map((file) => ({ kind: 'file', getAsFile: () => file })),
    dropEffect: 'none',
  }
}
