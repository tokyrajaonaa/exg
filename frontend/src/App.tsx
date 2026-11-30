import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './contexts/AuthContext'
import { AppLayout } from './layouts/AppLayout'
import { ConversationStagesPage } from './pages/ConversationStages/ConversationStagesPage'
import { FAQPage } from './pages/FAQ/FAQPage'
import { LoginPage } from './pages/Login/LoginPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/faq" element={<FAQPage />} />
              <Route path="/stages" element={<ConversationStagesPage />} />
            </Route>
          </Route>
          <Route path="/" element={<Navigate to="/faq" replace />} />
          <Route path="*" element={<Navigate to="/faq" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
