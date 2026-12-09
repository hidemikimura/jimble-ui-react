import { describe, expect, it } from 'vitest'
import en from '../locales/en'
import ja from './messages'

describe('bundled dictionaries', () => {
  it('en has every key of the Japanese dictionary', () => {
    const missing = Object.keys(ja).filter((key) => !(key in en))
    expect(missing).toEqual([])
  })
})
