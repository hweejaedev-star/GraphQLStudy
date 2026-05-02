import { useBookmarks } from '../hooks/useBookmarks'
import { formatCompact } from '../utils/format'
import styles from './BookmarkPanel.module.css'

export default function BookmarkPanel() {
  const { items, remove, clear } = useBookmarks()

  if (items.length === 0) return null

  return (
    <details className={styles.panel} open>
      <summary className={styles.summary}>
        <span className={styles.summaryTitle}>
          🔖 내 북마크
          <span className={styles.count}>{items.length}</span>
        </span>
        <button
          type="button"
          className={styles.clear}
          onClick={(e) => {
            e.preventDefault()
            if (confirm('모든 북마크를 삭제할까요?')) clear()
          }}
        >
          전체 삭제
        </button>
      </summary>
      <ul className={styles.list}>
        {items.map((b) => (
          <li key={b.id} className={styles.item}>
            <div className={styles.itemMain}>
              <a className={styles.itemTitle} href={b.url} target="_blank" rel="noreferrer">
                {b.nameWithOwner}
              </a>
              <div className={styles.itemMeta}>
                {b.primaryLanguage && <span>{b.primaryLanguage}</span>}
                <span>★ {formatCompact(b.stargazerCount)}</span>
              </div>
              {b.description && <div className={styles.itemDesc}>{b.description}</div>}
            </div>
            <button
              type="button"
              className={styles.removeBtn}
              aria-label={`${b.nameWithOwner} 북마크 삭제`}
              onClick={() => remove(b.id)}
            >
              삭제
            </button>
          </li>
        ))}
      </ul>
    </details>
  )
}
