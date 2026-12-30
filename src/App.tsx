import { RouterProvider } from 'react-router-dom'
import { SettingsProvider } from './context/SettingsContext'
import { ToastProvider } from './context/ToastContext'
import { router } from './router'

export default function App() {
  return (
    <ToastProvider>
      <SettingsProvider>
        <RouterProvider router={router} />
      </SettingsProvider>
    </ToastProvider>
  )
}
