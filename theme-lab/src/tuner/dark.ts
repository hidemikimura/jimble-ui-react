// 「ライトからダークを作る」: ライトの色からダークの色を作り（darken.ts）、ダークで基準に届かない組み合わせを直す
import { contrastOfVars, opaqueRgb, resolveVar, toRgb } from '../color'
import { deriveDark, liftContrast, normalizeValue } from '../darken'
import { splitLightDark, setForScheme } from '../merge'
import { PAIRS, v } from '../pairs'
import type { DarkResult } from './logic'
import type { TunerStore } from './store'

/** コントラストを直すとき、組み合わせを見直す回数（1 つ直すと、別の組み合わせが変わることがある） */
const FIX_PASSES = 3

/** 手で直したダークの色は残す。前に自動で作った色・既定のダークは、作り直す */
export function generateDark(
  store: TunerStore,
  defaults: ReadonlyMap<string, readonly [string, string]>,
): DarkResult {
  const made = new Set<string>()
  let kept = 0
  for (const [name, [defaultLight, defaultDark]] of defaults) {
    const now = store.now(name)
    if (!now) continue
    const pair = splitLightDark(now)
    const ours = [defaultDark, store.generatedDarkOf(name) ?? defaultDark].map(normalizeValue)
    if (pair && !ours.includes(normalizeValue(pair[1]))) {
      kept++ // 手で直したダークの色
      continue
    }
    const light = pair ? pair[0] : now
    const dark = deriveDark({ light, defaultLight, defaultDark }, opaqueRgb)
    made.add(name)
    store.rememberDark(name, dark)
    const value = `light-dark(${light}, ${dark})`
    if (normalizeValue(value) !== normalizeValue(now)) store.apply(name, value)
  }
  const { fixed, failed } = fixDarkContrast(store, made)
  return { made: made.size, kept, fixed, failed }
}

const belowMin = (fg: string, bg: string, min: number): boolean => {
  const ratio = contrastOfVars(fg, bg, 'dark')
  return ratio !== null && ratio < min
}

/** ダークで基準に届かない組み合わせの、前景（names に含まれるものだけ）の明るさを動かす */
function fixDarkContrast(store: TunerStore, names: ReadonlySet<string>): { fixed: number; failed: number } {
  const fixedNames = new Set<string>()
  for (let pass = 0; pass < FIX_PASSES; pass++) {
    let changed = false
    for (const [fg, bg, min] of PAIRS) {
      const [fgName, bgName] = [v(fg), v(bg)]
      if (!names.has(fgName) || !belowMin(fgName, bgName, min)) continue
      const [fgRgb, bgRgb] = [toRgb(resolveVar(fgName, 'dark')), toRgb(resolveVar(bgName, 'dark'))]
      const lifted = fgRgb && bgRgb ? liftContrast(fgRgb, bgRgb, min) : null
      if (!lifted) continue
      store.apply(fgName, setForScheme(store.now(fgName), 'dark', lifted))
      store.rememberDark(fgName, lifted)
      fixedNames.add(fgName)
      changed = true
    }
    if (!changed) break
  }
  const failed = PAIRS.filter(([fg, bg, min]) => belowMin(v(fg), v(bg), min)).length
  return { fixed: fixedNames.size, failed }
}
