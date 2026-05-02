import { Suspense } from 'react'
import SearchBar from '../components/SearchBar'
import SearchResults from '../components/SearchResults'
import ErrorBoundary from '../components/ErrorBoundary'
import BookmarkPanel from '../components/BookmarkPanel'
import { useSearchQueryParam } from '../hooks/useSearchQueryParam'
import styles from './SearchPage.module.css'

function Skeleton() {
  return (
    <div className={styles.skeleton} aria-busy="true" aria-label="검색 중">
      <div />
      <div />
      <div />
    </div>
  )
}

function EmptyHint() {
  return (
    <div className={styles.empty}>
      검색어를 입력해 GitHub 레포지토리를 찾아보세요. <br />
      예: <code>react</code>, <code>language:rust stars:&gt;1000</code>
    </div>
  )
}

export default function SearchPage() {
  const { query } = useSearchQueryParam()

  return (
    <main className={styles.page}>
      <h1 className={styles.heading}>GitHub Repository 검색</h1>
      <SearchBar />
      <BookmarkPanel />

      {query ? (
        <ErrorBoundary
          // 검색어가 바뀌면 ErrorBoundary 도 reset 되도록 key 사용
          key={query}
          fallback={(error, reset) => (
            <div className={styles.errorBox}>
              <span>에러: {error.message}</span>
              <button onClick={reset}>다시 시도</button>
            </div>
          )}
        >
          <Suspense fallback={<Skeleton />}>
            <SearchResults query={query} />
          </Suspense>
        </ErrorBoundary>
      ) : (
        <EmptyHint />
      )}
    </main>
  )
}
