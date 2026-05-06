import AppRouter from './app/router.jsx'
import { Toaster } from 'react-hot-toast'
import ServerWakeup from './components/ServerWakeup.jsx'

function App() {
  return (
    <ServerWakeup>
      <Toaster 
        position="bottom-right" 
        toastOptions={{
          style: {
            background: 'var(--color-surface-container-low)',
            color: 'var(--color-on-surface)',
            border: '1px solid var(--color-outline-variant)',
            borderRadius: '4px',
            fontSize: '14px',
            padding: '16px',
          },
          error: {
            iconTheme: {
              primary: 'var(--color-error)',
              secondary: 'var(--color-on-error)',
            },
          },
        }} 
      />
      <AppRouter />
    </ServerWakeup>
  )
}

export default App
