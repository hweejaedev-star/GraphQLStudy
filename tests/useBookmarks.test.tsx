import { describe, it, expect, beforeEach, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'

const KEY = 'cardoc:bookmarks:v1'

const SAMPLE = {
  id: 'repo-1',
  nameWithOwner: 'facebook/relay',
  url: 'https://github.com/facebook/relay',
  description: 'Relay is a JavaScript framework',
  primaryLanguage: 'TypeScript',
  stargazerCount: 18000,
}

const SAMPLE2 = {
  id: 'repo-2',
  nameWithOwner: 'vitejs/vite',
  url: 'https://github.com/vitejs/vite',
  description: 'Next generation frontend tooling',
  primaryLanguage: 'TypeScript',
  stargazerCount: 70000,
}

// Reset module-level store between tests so each test starts clean
beforeEach(() => {
  localStorage.clear()
  vi.resetModules()
})

async function loadHook() {
  const mod = await import('../src/hooks/useBookmarks')
  return mod.useBookmarks
}

describe('useBookmarks', () => {
  it('returns empty list when nothing is stored', async () => {
    const useBookmarks = await loadHook()
    const { result } = renderHook(() => useBookmarks())
    expect(result.current.items).toEqual([])
    expect(result.current.isBookmarked('repo-1')).toBe(false)
  })

  it('toggle adds an item with bookmarkedAt timestamp', async () => {
    const useBookmarks = await loadHook()
    const { result } = renderHook(() => useBookmarks())

    act(() => result.current.toggle(SAMPLE))

    expect(result.current.items).toHaveLength(1)
    expect(result.current.items[0]).toMatchObject(SAMPLE)
    expect(result.current.items[0].bookmarkedAt).toEqual(expect.any(Number))
    expect(result.current.isBookmarked(SAMPLE.id)).toBe(true)
  })

  it('toggle removes an existing item', async () => {
    const useBookmarks = await loadHook()
    const { result } = renderHook(() => useBookmarks())

    act(() => result.current.toggle(SAMPLE))
    act(() => result.current.toggle(SAMPLE))

    expect(result.current.items).toEqual([])
    expect(result.current.isBookmarked(SAMPLE.id)).toBe(false)
  })

  it('persists items to localStorage', async () => {
    const useBookmarks = await loadHook()
    const { result } = renderHook(() => useBookmarks())

    act(() => result.current.toggle(SAMPLE))

    const stored = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    expect(stored).toHaveLength(1)
    expect(stored[0].id).toBe(SAMPLE.id)
  })

  it('hydrates from localStorage on first load', async () => {
    const seed = [{ ...SAMPLE, bookmarkedAt: 123 }]
    localStorage.setItem(KEY, JSON.stringify(seed))

    const useBookmarks = await loadHook()
    const { result } = renderHook(() => useBookmarks())

    expect(result.current.items).toEqual(seed)
    expect(result.current.isBookmarked(SAMPLE.id)).toBe(true)
  })

  it('shares state between concurrent hook consumers (single source of truth)', async () => {
    const useBookmarks = await loadHook()
    const { result: a } = renderHook(() => useBookmarks())
    const { result: b } = renderHook(() => useBookmarks())

    act(() => a.current.toggle(SAMPLE))

    // The other consumer must see the change without remount/refresh
    expect(b.current.items).toHaveLength(1)
    expect(b.current.isBookmarked(SAMPLE.id)).toBe(true)
  })

  it('remove deletes a specific bookmark', async () => {
    const useBookmarks = await loadHook()
    const { result } = renderHook(() => useBookmarks())

    act(() => result.current.toggle(SAMPLE))
    act(() => result.current.toggle(SAMPLE2))
    expect(result.current.items).toHaveLength(2)

    act(() => result.current.remove(SAMPLE.id))
    expect(result.current.items).toHaveLength(1)
    expect(result.current.items[0].id).toBe(SAMPLE2.id)
  })

  it('clear empties the list', async () => {
    const useBookmarks = await loadHook()
    const { result } = renderHook(() => useBookmarks())

    act(() => result.current.toggle(SAMPLE))
    act(() => result.current.toggle(SAMPLE2))

    act(() => result.current.clear())

    expect(result.current.items).toEqual([])
    expect(JSON.parse(localStorage.getItem(KEY) ?? '[]')).toEqual([])
  })

  it('returns empty list when localStorage has corrupt JSON', async () => {
    localStorage.setItem(KEY, '{not json')

    const useBookmarks = await loadHook()
    const { result } = renderHook(() => useBookmarks())

    expect(result.current.items).toEqual([])
  })
})
