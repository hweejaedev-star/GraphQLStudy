import { useCallback, useEffect, useSyncExternalStore } from 'react'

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

function readFromStorage(): BookmarkSnapshot[] {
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

// 모듈 레벨 단일 소스 — 모든 useBookmarks 인스턴스가 같은 데이터를 본다.
let items: BookmarkSnapshot[] = readFromStorage()
const listeners = new Set<() => void>()

function emit() {
  for (const l of listeners) l()
}

function setItems(next: BookmarkSnapshot[]) {
  items = next
  localStorage.setItem(KEY, JSON.stringify(next))
  emit()
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

function getSnapshot() {
  return items
}

function getServerSnapshot(): BookmarkSnapshot[] {
  return []
}

/**
 * 북마크 영속화 + 탭 내/탭 간 실시간 동기화.
 * - 모듈 레벨 store + useSyncExternalStore 로 모든 구독 컴포넌트가 즉시 갱신.
 * - 다른 탭의 변경은 storage 이벤트로 흡수.
 */
export function useBookmarks() {
  const list = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  // 다른 탭에서 localStorage 가 바뀐 경우 모듈 상태도 갱신
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) {
        items = readFromStorage()
        emit()
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const isBookmarked = useCallback((id: string) => list.some((b) => b.id === id), [list])

  const toggle = useCallback((snap: Omit<BookmarkSnapshot, 'bookmarkedAt'>) => {
    const exists = items.some((b) => b.id === snap.id)
    setItems(
      exists
        ? items.filter((b) => b.id !== snap.id)
        : [{ ...snap, bookmarkedAt: Date.now() }, ...items],
    )
  }, [])

  const remove = useCallback((id: string) => {
    setItems(items.filter((b) => b.id !== id))
  }, [])

  const clear = useCallback(() => {
    setItems([])
  }, [])

  return { items: list, isBookmarked, toggle, remove, clear }
}
