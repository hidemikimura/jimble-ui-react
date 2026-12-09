// テーマ調整パネルの「試しの値」（要素の style に当て、書き出す分を持つ）
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Preset } from '../presets'
import { THEME_EVENT, TunerStore } from './store'

const DECLARED: Record<string, string> = {
  '--jimble-color-text': 'light-dark(#111111, #eeeeee)',
  '--jimble-app-shell-header-bg': '#ffffff',
}

function setup() {
  const el = document.createElement('div')
  const store = new TunerStore({ target: () => el, declared: (n) => DECLARED[n] })
  return { el, store }
}

const preset = (name: string, decls: [string, string][]): Preset => ({
  name,
  description: `${name} の説明`,
  decls: decls.map(([n, value]) => ({ name: n, value })),
})

afterEach(() => vi.restoreAllMocks())

describe('TunerStore', () => {
  it('applies a trimmed value to the target and records it', () => {
    // Arrange
    const { el, store } = setup()

    // Act
    store.set('--jimble-radius-md', '  6px ')

    // Assert
    expect(el.style.getPropertyValue('--jimble-radius-md')).toBe('6px')
    expect(store.getState().overrides.get('--jimble-radius-md')).toBe('6px')
  })

  it('removes the trial value when set to an empty string', () => {
    const { el, store } = setup()
    store.set('--jimble-radius-md', '6px')

    store.set('--jimble-radius-md', ' ')

    expect(el.style.getPropertyValue('--jimble-radius-md')).toBe('')
    expect(store.getState().overrides.size).toBe(0)
  })

  it('replaces the overrides map instead of mutating it', () => {
    const { store } = setup()
    const before = store.getState().overrides

    store.set('--a', '1')

    expect(before.size).toBe(0)
    expect(store.getState().overrides).not.toBe(before)
  })

  it('notifies subscribers and dispatches the theme event on every change', () => {
    const { store } = setup()
    const listener = vi.fn()
    const onTheme = vi.fn()
    store.subscribe(listener)
    window.addEventListener(THEME_EVENT, onTheme)

    store.set('--a', '1')
    store.touch()
    window.removeEventListener(THEME_EVENT, onTheme)

    expect(listener).toHaveBeenCalledTimes(2)
    expect(onTheme).toHaveBeenCalledTimes(2)
    expect(store.getState().version).toBe(2)
  })

  it('stops notifying after unsubscribe', () => {
    const { store } = setup()
    const listener = vi.fn()
    store.subscribe(listener)()

    store.set('--a', '1')

    expect(listener).not.toHaveBeenCalled()
  })

  it('reads the trial value first, then the declared one', () => {
    const { store } = setup()
    expect(store.now('--jimble-app-shell-header-bg')).toBe('#ffffff')

    store.set('--jimble-app-shell-header-bg', '#000000')

    expect(store.now('--jimble-app-shell-header-bg')).toBe('#000000')
  })

  describe('setColor', () => {
    it('changes only the dark side of a light-dark() value in dark mode', () => {
      const { store } = setup()
      store.setColor('--jimble-color-text', '#ffffff', { scale: false, scheme: 'dark' })
      expect(store.now('--jimble-color-text')).toBe('light-dark(#111111, #ffffff)')
    })

    it('turns a single value into light-dark() when picked in dark mode', () => {
      const { store } = setup()
      store.setColor('--jimble-app-shell-header-bg', '#222222', { scale: false, scheme: 'dark' })
      expect(store.now('--jimble-app-shell-header-bg')).toBe('light-dark(#ffffff, #222222)')
    })

    it('writes scale colors as is for both modes', () => {
      const { store } = setup()
      store.setColor('--jimble-color-primary-600', '#336699', { scale: true, scheme: 'dark' })
      expect(store.now('--jimble-color-primary-600')).toBe('#336699')
    })
  })

  describe('applyPreset', () => {
    it('applies the preset values and remembers the choice', () => {
      const { el, store } = setup()

      store.applyPreset('theme', preset('ocean', [['--jimble-radius-md', '4px']]))

      expect(el.style.getPropertyValue('--jimble-radius-md')).toBe('4px')
      expect(store.getState().themeChoice).toBe('ocean')
    })

    it('removes the previous preset values before applying the next one', () => {
      const { el, store } = setup()
      store.applyPreset('theme', preset('ocean', [['--a', '1'], ['--b', '2']]))

      store.applyPreset('theme', preset('forest', [['--a', '3']]))

      expect(el.style.getPropertyValue('--b')).toBe('')
      expect([...store.getState().overrides]).toEqual([['--a', '3']])
    })

    it('keeps the other kind of preset and manual values', () => {
      const { store } = setup()
      store.set('--manual', '1px')
      store.applyPreset('density', preset('compact', [['--d', '2px']]))

      store.applyPreset('theme', preset('ocean', [['--t', '3px']]))
      store.applyPreset('theme', undefined)

      expect(store.getState().overrides).toEqual(
        new Map([
          ['--manual', '1px'],
          ['--d', '2px'],
        ]),
      )
      expect(store.getState().themeChoice).toBe('')
      expect(store.getState().densityChoice).toBe('compact')
    })
  })

  it('reset clears every trial value, choice and generated dark color', () => {
    const { el, store } = setup()
    store.applyMany([
      ['--a', '1'],
      ['--b', '2'],
    ])
    store.applyPreset('density', preset('compact', [['--d', '2px']]))
    store.rememberDark('--a', '#000000')

    store.reset()

    expect(el.getAttribute('style') ?? '').toBe('')
    expect(store.getState()).toMatchObject({ themeChoice: '', densityChoice: '' })
    expect(store.getState().overrides.size).toBe(0)
    expect(store.generatedDarkOf('--a')).toBeUndefined()
  })
})
