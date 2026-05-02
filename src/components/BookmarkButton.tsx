import { useBookmarks } from '../hooks/useBookmarks'
import type { BookmarkSnapshot } from '../hooks/useBookmarks'
import styles from './BookmarkButton.module.css'

type Props = {
  snapshot: Omit<BookmarkSnapshot, 'bookmarkedAt'>
}

export default function BookmarkButton({ snapshot }: Props) {
  const { isBookmarked, toggle } = useBookmarks()
  const on = isBookmarked(snapshot.id)

  return (
    <button
      type="button"
      className={styles.btn}
      aria-pressed={on}
      aria-label={on ? '북마크 해제' : '북마크 추가'}
      onClick={() => toggle(snapshot)}
    >
      {on ? '🔖 북마크됨' : '🔖 북마크'}
    </button>
  )
}
