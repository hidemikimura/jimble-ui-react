import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { cx } from './cx'
import { matches, fold } from './text-match'
import { Typeahead } from './typeahead'
import { useControllableState } from './use-controllable'
import { getValidationMessage } from './validation'
import { translate } from '../i18n'
import { lockScroll, unlockScroll } from './scroll-lock'
import { popModal, pushModal, topModal, onModalChange } from './modal-stack'

describe('cx', () => {
  it('joins truthy class names', () => {
    expect(cx('a', false, null, undefined, 'b')).toBe('a b')
  })
})

describe('useControllableState', () => {
  it('keeps its own state when uncontrolled', () => {
    const onChange = vi.fn()
    const { result } = renderHook(() => useControllableState<string | undefined>(undefined, 'a', onChange))
    act(() => result.current[1]('b'))
    expect(result.current[0]).toBe('b')
    expect(onChange).toHaveBeenCalledWith('b')
  })

  it('follows the value prop when controlled', () => {
    const onChange = vi.fn()
    const { result, rerender } = renderHook(({ v }) => useControllableState(v, 'a', onChange), {
      initialProps: { v: 'x' },
    })
    act(() => result.current[1]('y'))
    expect(result.current[0]).toBe('x')
    expect(onChange).toHaveBeenCalledWith('y')
    rerender({ v: 'y' })
    expect(result.current[0]).toBe('y')
  })
})

describe('text-match', () => {
  it('folds width, case and kana', () => {
    expect(fold('ＡＢＣ カタカナ')).toBe('abcかたかな')
  })
  it('matches by contains and starts-with', () => {
    expect(matches('とう', '東京', 'とうきょう')).toBe(true)
    expect(matches('きょう', '東京', 'とうきょう', 'starts-with')).toBe(false)
    expect(matches('', 'x')).toBe(true)
  })
})

describe('Typeahead', () => {
  it('cycles through items starting with the same letter', () => {
    const t = new Typeahead()
    const items = ['apple', 'avocado', 'banana']
    expect(t.match('a', items, undefined, (s) => s)).toBe('apple')
    expect(t.match('a', items, 'apple', (s) => s)).toBe('avocado')
  })
  it('detects printable characters', () => {
    expect(Typeahead.isChar({ key: 'a', ctrlKey: false, metaKey: false, altKey: false })).toBe(true)
    expect(Typeahead.isChar({ key: 'Enter', ctrlKey: false, metaKey: false, altKey: false })).toBe(false)
  })
})

describe('getValidationMessage', () => {
  it('translates valueMissing by kind', () => {
    const input = document.createElement('input')
    input.required = true
    expect(getValidationMessage(input, translate)).toBe('この項目は必須です')
    input.type = 'checkbox'
    expect(getValidationMessage(input, translate, 'check')).toBe('チェックしてください')
  })
  it('returns custom validity as is, and empty when valid', () => {
    const input = document.createElement('input')
    expect(getValidationMessage(input, translate)).toBe('')
    input.setCustomValidity('サーバーのエラー')
    expect(getValidationMessage(input, translate)).toBe('サーバーのエラー')
  })
})

describe('scroll-lock', () => {
  it('locks once and unlocks after the last release', () => {
    lockScroll()
    lockScroll()
    expect(document.documentElement.style.overflow).toBe('hidden')
    unlockScroll()
    expect(document.documentElement.style.overflow).toBe('hidden')
    unlockScroll()
    expect(document.documentElement.style.overflow).toBe('')
  })
})

describe('modal-stack', () => {
  it('tracks the top-most modal and notifies', () => {
    const fn = vi.fn()
    const off = onModalChange(fn)
    const a = document.createElement('dialog')
    const b = document.createElement('dialog')
    pushModal(a)
    pushModal(b)
    expect(topModal()).toBe(b)
    popModal(b)
    expect(topModal()).toBe(a)
    popModal(a)
    expect(topModal()).toBeUndefined()
    expect(fn).toHaveBeenCalledTimes(4)
    off()
  })
})
