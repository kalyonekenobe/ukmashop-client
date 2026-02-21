import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '@/context/auth-context.tsx'
import { ProtectedRoute } from '@/components/protected-route.tsx'
import { AppLayout } from '@/components/app-layout.tsx'
import { LoginPage } from '@/pages/login.tsx'
import { DashboardPage } from '@/pages/dashboard.tsx'
import { UsersPage } from '@/pages/users.tsx'
import { OrdersPage } from '@/pages/orders.tsx'
import { Toaster } from '@/components/ui/sonner.tsx'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/orders" element={<OrdersPage />} />
            </Route>
          </Route>
        </Routes>
        <Toaster richColors position="top-right" />
      </AuthProvider>
    </BrowserRouter>
  )
}
