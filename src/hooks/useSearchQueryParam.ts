import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

const PARAM = 'q'

/**
 * URL 의 ?q= 파라미터를 단일 진실의 원천(single source of truth)으로 다룬다.
 * - 검색바는 이 훅의 setQuery 만 호출하고, 결과 패칭은 query 변화에 반응한다.
 * - 빈 문자열을 set 하면 ?q 자체를 제거해 URL 을 깔끔하게 유지한다.
 */
export function useSearchQueryParam() {
  const [params, setParams] = useSearchParams()
  const query = params.get(PARAM) ?? ''

  const setQuery = useCallback(
    (next: string) => {
      const np = new URLSearchParams(params)
      const trimmed = next.trim()
      if (trimmed) np.set(PARAM, trimmed)
      else np.delete(PARAM)
      setParams(np)
    },
    [params, setParams],
  )

  return { query, setQuery }
}
