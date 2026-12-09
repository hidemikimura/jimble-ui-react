import { afterEach, describe, expect, it, vi } from 'vitest'
import en from '../locales/en'
import ja from './messages'
import { getLocale, onLocaleChange, setLocale, setMessages, translate } from '.'

afterEach(() => setLocale(ja))

describe('i18n', () => {
  it('defaults to Japanese', () => {
    expect(getLocale()).toBe('ja')
    expect(translate('common.loading')).toBe('読み込み中')
  })

  it('replaces placeholders with params', () => {
    expect(translate('table.selectRow', { name: '注文 1' })).toBe('注文 1 を選択')
  })

  it('switches locale and notifies listeners', () => {
    const listener = vi.fn()
    const off = onLocaleChange(listener)
    setLocale(en)
    expect(getLocale()).toBe('en')
    expect(translate('common.loading')).toBe('Loading')
    expect(listener).toHaveBeenCalledTimes(1)
    off()
    setLocale(ja)
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('falls back to Japanese for keys missing in a locale', () => {
    setLocale({ $locale: 'xx', 'common.loading': 'xx-loading' })
    expect(translate('common.loading')).toBe('xx-loading')
    expect(translate('dialog.close')).toBe('閉じる')
  })

  it('overrides individual messages', () => {
    setMessages({ 'dialog.close': 'とじる' })
    expect(translate('dialog.close')).toBe('とじる')
  })

  it('supports function messages', () => {
    setMessages({ 'table.selectRow': (p) => `pick ${p.name}` })
    expect(translate('table.selectRow', { name: 'a' })).toBe('pick a')
  })

  it('warns and returns the key for unknown keys', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(translate('nope' as never)).toBe('nope')
    expect(spy).toHaveBeenCalled()
    spy.mockRestore()
  })
})
