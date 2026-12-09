import { describe, expect, it } from 'vitest'
import { formatHotkey, isEditableTarget, matchesHotkey, parseHotkey } from './hotkey'

const ev = (init: KeyboardEventInit) => new KeyboardEvent('keydown', init)

describe('hotkey', () => {
  it('parses hotkey strings and rejects invalid ones', () => {
    expect(parseHotkey('mod+k')).toMatchObject({ key: 'k', mod: true })
    expect(parseHotkey('ctrl+shift+p')).toMatchObject({ key: 'p', ctrl: true, shift: true })
    expect(parseHotkey('mod+')).toBeUndefined()
    expect(parseHotkey('hyper+k')).toBeUndefined()
    expect(parseHotkey(undefined)).toBeUndefined()
  })

  it('matches mod as Meta on Apple platforms and Ctrl elsewhere, rejecting extra modifiers', () => {
    const hk = parseHotkey('mod+k')!
    expect(matchesHotkey(ev({ key: 'k', metaKey: true }), hk, true)).toBe(true)
    expect(matchesHotkey(ev({ key: 'k', ctrlKey: true }), hk, true)).toBe(false)
    expect(matchesHotkey(ev({ key: 'K', ctrlKey: true }), hk, false)).toBe(true)
    expect(matchesHotkey(ev({ key: 'k', ctrlKey: true, shiftKey: true }), hk, false)).toBe(false)
  })

  it('detects editable targets', () => {
    const field = document.createElement('input')
    const checkbox = Object.assign(document.createElement('input'), { type: 'checkbox' })
    document.body.append(field, checkbox)
    const results: boolean[] = []
    const listen = (e: Event) => results.push(isEditableTarget(e))
    field.addEventListener('keydown', listen)
    checkbox.addEventListener('keydown', listen)
    field.dispatchEvent(ev({ bubbles: true, composed: true }))
    checkbox.dispatchEvent(ev({ bubbles: true, composed: true }))
    field.remove()
    checkbox.remove()
    expect(results).toEqual([true, false])
  })

  it('formats platform-aware labels', () => {
    expect(formatHotkey('mod+k', true)).toBe('⌘K')
    expect(formatHotkey('mod+k', false)).toBe('Ctrl+K')
    expect(formatHotkey('ctrl+shift+p', true)).toBe('⌃⇧P')
    expect(formatHotkey('alt+enter', false)).toBe('Alt+Enter')
    expect(formatHotkey('nope+k', false)).toBe('')
  })
})
