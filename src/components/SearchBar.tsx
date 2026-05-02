import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useSearchQueryParam } from '../hooks/useSearchQueryParam'
import styles from './SearchBar.module.css'

export default function SearchBar() {
  const { query, setQuery } = useSearchQueryParam()
  const [draft, setDraft] = useState(query)

  // URL 이 외부 요인(뒤로가기, 직접 입력 등)으로 바뀌면 input 도 따라 동기화
  useEffect(() => {
    setDraft(query)
  }, [query])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setQuery(draft)
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} role="search">
      <input
        className={styles.input}
        type="search"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="GitHub 레포지토리 검색 (예: react, language:rust stars:>1000)"
        aria-label="검색어"
        autoFocus
      />
      <button className={styles.button} type="submit">
        검색
      </button>
    </form>
  )
}
