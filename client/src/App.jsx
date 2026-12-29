import { BrowserRouter } from 'react-router-dom'
import AuthProvider from './context/AuthContext.jsx'
import AppRoutes from './routes/AppRoutes.jsx'

// App root: router + auth provider around every route.
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
