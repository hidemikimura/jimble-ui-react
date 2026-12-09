import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { rewrite } from '../scripts/fix-dts-extensions'

const dir = mkdtempSync(join(tmpdir(), 'dts-'))
mkdirSync(join(dir, 'button'))
writeFileSync(join(dir, 'button/index.d.ts'), '')
writeFileSync(join(dir, 'types.d.ts'), '')
const from = join(dir, 'index.d.ts')

afterAll(() => rmSync(dir, { recursive: true, force: true }))

describe('fix-dts-extensions: rewrite', () => {
  it('adds .js to files and /index.js to directories', () => {
    const out = rewrite(from, "export * from './button';\nexport type { A } from './types';\n")
    expect(out).toBe("export * from './button/index.js';\nexport type { A } from './types.js';\n")
  })

  it('rewrites import() type expressions and leaves packages and existing extensions alone', () => {
    const out = rewrite(from, "type T = import('./types').A\nimport { x } from 'react'\nexport * from './types.js'\n")
    expect(out).toBe("type T = import('./types.js').A\nimport { x } from 'react'\nexport * from './types.js'\n")
  })

  it('throws when a relative import cannot be resolved', () => {
    expect(() => rewrite(from, "export * from './missing'")).toThrow('./missing')
  })
})
