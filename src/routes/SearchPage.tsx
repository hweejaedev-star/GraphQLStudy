import SearchBar from '../components/SearchBar'
import { useSearchQueryParam } from '../hooks/useSearchQueryParam'

export default function SearchPage() {
  const { query } = useSearchQueryParam()

  return (
    <main style={{ padding: '2rem', maxWidth: 960, margin: '0 auto' }}>
      <h1>GitHub Repository 검색</h1>
      <SearchBar />
      <p style={{ marginTop: '1rem', color: 'var(--text-soft)' }}>
        현재 쿼리: <code>{query || '(없음)'}</code>
      </p>
    </main>
  )
}
