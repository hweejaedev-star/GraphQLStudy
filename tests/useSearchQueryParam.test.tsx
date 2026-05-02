import { describe, it, expect } from 'vitest'
import { act, render, renderHook, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useSearchQueryParam } from '../src/hooks/useSearchQueryParam'
import type { ReactNode } from 'react'

function wrapper(initialEntries: string[]) {
  return ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
  )
}

describe('useSearchQueryParam', () => {
  it('returns empty string when ?q is not present', () => {
    const { result } = renderHook(() => useSearchQueryParam(), {
      wrapper: wrapper(['/']),
    })
    expect(result.current.query).toBe('')
  })

  it('reads ?q parameter from URL', () => {
    const { result } = renderHook(() => useSearchQueryParam(), {
      wrapper: wrapper(['/?q=react']),
    })
    expect(result.current.query).toBe('react')
  })

  it('decodes URL-encoded query', () => {
    const { result } = renderHook(() => useSearchQueryParam(), {
      wrapper: wrapper(['/?q=language%3Arust%20stars%3A%3E1000']),
    })
    expect(result.current.query).toBe('language:rust stars:>1000')
  })

  it('setQuery updates the URL with the new value', () => {
    function Probe() {
      const { query, setQuery } = useSearchQueryParam()
      const location = useLocation()
      return (
        <>
          <span data-testid="query">{query}</span>
          <span data-testid="search">{location.search}</span>
          <button onClick={() => setQuery('typescript')}>set</button>
        </>
      )
    }

    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<Probe />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByTestId('search').textContent).toBe('')

    act(() => {
      screen.getByText('set').click()
    })

    expect(screen.getByTestId('query').textContent).toBe('typescript')
    expect(screen.getByTestId('search').textContent).toContain('q=typescript')
  })

  it('removes ?q when set to empty/whitespace string', () => {
    function Probe() {
      const { setQuery } = useSearchQueryParam()
      const location = useLocation()
      return (
        <>
          <span data-testid="search">{location.search}</span>
          <button onClick={() => setQuery('   ')}>clear</button>
        </>
      )
    }

    render(
      <MemoryRouter initialEntries={['/?q=react']}>
        <Routes>
          <Route path="/" element={<Probe />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByTestId('search').textContent).toContain('q=react')

    act(() => {
      screen.getByText('clear').click()
    })

    expect(screen.getByTestId('search').textContent).not.toContain('q=')
  })
})
