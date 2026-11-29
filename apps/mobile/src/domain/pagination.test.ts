import { describe, expect, it } from 'vitest'
import { paginate, parsePageSize } from './pagination'

const list = Array.from({ length: 45 }, (_, i) => i + 1)

describe('paginate', () => {
  it('slices the requested page', () => {
    expect(paginate(list, 2, 20)).toEqual({ items: list.slice(20, 40), page: 2, pageCount: 3 })
    expect(paginate(list, 3, 20).items).toEqual([41, 42, 43, 44, 45])
  })

  it('clamps out-of-range pages (e.g. after a bigger page size)', () => {
    expect(paginate(list, 9, 20).page).toBe(3)
    expect(paginate(list, 0, 20).page).toBe(1)
    expect(paginate(list, 3, 50)).toMatchObject({ page: 1, pageCount: 1 })
  })

  it('has one empty page for an empty list', () => {
    expect(paginate([], 1, 20)).toEqual({ items: [], page: 1, pageCount: 1 })
  })
})

describe('parsePageSize', () => {
  it('accepts only the offered sizes', () => {
    expect(parsePageSize('50')).toBe(50)
    expect(parsePageSize('100')).toBe(100)
    expect(parsePageSize('7')).toBe(20)
    expect(parsePageSize(null)).toBe(20)
  })
})
