import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import AppShell from './layouts/AppShell'

// Mỗi trang là một file JS riêng, chỉ tải khi người dùng mở trang đó.
const Dashboard = lazy(() => import('../features/dashboard/pages/Dashboard'))
const ActivityLog = lazy(() => import('../features/dashboard/pages/ActivityLog'))
const ProjectsList = lazy(() => import('../features/projects/pages/ProjectsList'))
const ProjectDetail = lazy(() => import('../features/projects/pages/ProjectDetail'))
const Tasks = lazy(() => import('../features/tasks/pages/Tasks'))
const TaskDetail = lazy(() => import('../features/tasks/pages/TaskDetail'))
const UsersList = lazy(() => import('../features/users/pages/UsersList'))
const ContractsList = lazy(() => import('../features/contracts/pages/ContractsList'))
const CustomersList = lazy(() => import('../features/customers/pages/CustomersList'))
const NotificationsPage = lazy(() => import('../features/notifications/pages/NotificationsPage'))
const AccountPage = lazy(() => import('../features/account/pages/AccountPage'))
const Reports = lazy(() => import('../features/reports/pages/Reports').then((m) => ({ default: m.Reports })))
import Login from '../features/auth/pages/Login'
import useAuthStore from '../stores/useAuthStore'

function ProtectedRoute({ children }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const location = useLocation()
  
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  
  return children
}

function AppRouter() {
  const location = useLocation();
  const backgroundLocation = location.state?.backgroundLocation;

  return (
    <Suspense fallback={null}>
      <Routes location={backgroundLocation || location}>
        <Route path="/login" element={<Login />} />
        
        <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/projects" element={<ProjectsList />} />
          <Route path="/projects/:projectId" element={<ProjectDetail />} />
          {/* Mở thẳng link công việc: bảng công việc ở phía sau, chi tiết trong panel trượt */}
          <Route path="/tasks" element={<Tasks />}>
            <Route path=":taskId" element={<TaskDetail />} />
          </Route>
          <Route path="/contracts" element={<ContractsList />} />
          <Route path="/customers" element={<CustomersList />} />
          <Route path="/users" element={<UsersList />} />
          <Route path="/activity-log" element={<ActivityLog />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/account" element={<AccountPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {backgroundLocation && (
        <Routes>
           <Route path="/tasks/:taskId" element={<TaskDetail />} />
        </Routes>
      )}
    </Suspense>
  )
}

export default AppRouter
