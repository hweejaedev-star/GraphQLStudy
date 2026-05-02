import { useCallback, useEffect, useState } from 'react'

export type BookmarkSnapshot = {
  id: string
  nameWithOwner: string
  url: string
  description: string | null
  primaryLanguage: string | null
  stargazerCount: number
  bookmarkedAt: number
}

const KEY = 'cardoc:bookmarks:v1'

function load(): BookmarkSnapshot[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function persist(items: BookmarkSnapshot[]) {
  localStorage.setItem(KEY, JSON.stringify(items))
}

/**
 * 북마크 영속화 + 다중 탭 동기화.
 * - localStorage 에 직렬화하여 새로고침 후에도 유지.
 * - storage 이벤트로 다른 탭의 변경도 반영.
 */
export function useBookmarks() {
  const [items, setItems] = useState<BookmarkSnapshot[]>(load)

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) setItems(load())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const isBookmarked = useCallback(
    (id: string) => items.some((b) => b.id === id),
    [items],
  )

  const toggle = useCallback((snap: Omit<BookmarkSnapshot, 'bookmarkedAt'>) => {
    setItems((prev) => {
      const exists = prev.some((b) => b.id === snap.id)
      const next = exists
        ? prev.filter((b) => b.id !== snap.id)
        : [{ ...snap, bookmarkedAt: Date.now() }, ...prev]
      persist(next)
      return next
    })
  }, [])

  const remove = useCallback((id: string) => {
    setItems((prev) => {
      const next = prev.filter((b) => b.id !== id)
      persist(next)
      return next
    })
  }, [])

  const clear = useCallback(() => {
    setItems([])
    persist([])
  }, [])

  return { items, isBookmarked, toggle, remove, clear }
}
