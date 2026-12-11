import { lazy, Suspense } from 'react'
import { useLocation } from 'react-router-dom'
import AppRouter from './app/router.jsx'
import AppToaster from './components/ui/Toast.jsx'
import ServerWakeup from './components/ServerWakeup.jsx'

// Trang xem thử component, chỉ có khi chạy dev (không vào bản build).
const DevUiPage = import.meta.env.DEV ? lazy(() => import('./features/dev-ui/pages/DevUiPage.jsx')) : null

function App() {
  const { pathname } = useLocation()

  if (DevUiPage && pathname.startsWith('/dev/ui')) {
    return (
      <Suspense fallback={null}>
        <AppToaster />
        <DevUiPage />
      </Suspense>
    )
  }

  return (
    <ServerWakeup>
      <AppToaster />
      <AppRouter />
    </ServerWakeup>
  )
}

export default App
