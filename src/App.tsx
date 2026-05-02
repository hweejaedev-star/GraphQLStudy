import { Suspense } from 'react'
import { RelayEnvironmentProvider } from 'react-relay'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { environment } from './relay/environment'
import SearchPage from './routes/SearchPage'

export default function App() {
  return (
    <RelayEnvironmentProvider environment={environment}>
      <BrowserRouter>
        <Suspense fallback={<div className="page-loading">Loading…</div>}>
          <Routes>
            <Route path="/" element={<SearchPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </RelayEnvironmentProvider>
  )
}
