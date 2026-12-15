import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { Layout } from './components/Layout'
import { RequireAuth } from './components/RequireAuth'
import { BenchmarkDetailPage } from './pages/BenchmarkDetailPage'
import { BenchmarkFormPage } from './pages/BenchmarkFormPage'
import { BenchmarksPage } from './pages/BenchmarksPage'
import { EditorPage } from './pages/EditorPage'
import { LoginPage } from './pages/LoginPage'
import { MySubmissionsPage } from './pages/MySubmissionsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RegisterPage } from './pages/RegisterPage'
import { SubmissionDetailPage } from './pages/SubmissionDetailPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Navigate to="/benchmarks" replace />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="benchmarks" element={<BenchmarksPage />} />
            <Route
              path="benchmarks/new"
              element={
                <RequireAuth>
                  <BenchmarkFormPage />
                </RequireAuth>
              }
            />
            <Route path="benchmarks/:id" element={<BenchmarkDetailPage />} />
            <Route
              path="benchmarks/:id/edit"
              element={
                <RequireAuth>
                  <BenchmarkFormPage />
                </RequireAuth>
              }
            />
            <Route path="editor" element={<EditorPage />} />
            <Route
              path="submissions"
              element={
                <RequireAuth>
                  <MySubmissionsPage />
                </RequireAuth>
              }
            />
            <Route path="submissions/:id" element={<SubmissionDetailPage />} />
            <Route
              path="submissions/:id/edit"
              element={
                <RequireAuth>
                  <EditorPage />
                </RequireAuth>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
