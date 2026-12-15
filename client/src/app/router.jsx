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
const PortalShell = lazy(() => import('../features/portal/components/PortalShell'))
const PortalHome = lazy(() => import('../features/portal/pages/PortalHome'))
const PortalProgress = lazy(() => import('../features/portal/pages/PortalProgress'))
const PortalPhotos = lazy(() => import('../features/portal/pages/PortalPhotos'))
const PortalApprovals = lazy(() => import('../features/portal/pages/PortalApprovals'))
const PortalChangeOrder = lazy(() => import('../features/portal/pages/PortalChangeOrder'))
const PortalDesign = lazy(() => import('../features/portal/pages/PortalDesign'))
const PortalAcceptance = lazy(() => import('../features/portal/pages/portal-acceptance'))
const PortalPayments = lazy(() => import('../features/portal/pages/portal-payments'))
const PortalWarranty = lazy(() => import('../features/portal/pages/portal-warranty'))
const PortalAccount = lazy(() => import('../features/portal/pages/PortalAccount'))
const PortalChangePassword = lazy(() => import('../features/portal/pages/PortalChangePassword'))
import Login from '../features/auth/pages/Login'
import { homePath } from '../features/auth/home-path'
import useAuthStore from '../stores/useAuthStore'

// area: 'internal' (nhân viên) hoặc 'portal' (khách). Người dùng vào nhầm khu thì đưa về trang đầu
// của mình; API cũng chặn (403), ở đây chỉ để khách không thấy màn hình nội bộ trống.
function ProtectedRoute({ area, children }) {
  const { isAuthenticated, user } = useAuthStore()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  const isCustomer = user?.role === 'CUSTOMER'
  if (isCustomer !== (area === 'portal')) {
    return <Navigate to={homePath(user)} replace />
  }
  if (isCustomer && user.mustChangePassword && location.pathname !== '/portal/change-password') {
    return <Navigate to="/portal/change-password" replace />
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
        
        <Route path="/portal/change-password" element={<ProtectedRoute area="portal"><PortalChangePassword /></ProtectedRoute>} />
        <Route path="/portal" element={<ProtectedRoute area="portal"><PortalShell /></ProtectedRoute>}>
          <Route index element={<PortalHome />} />
          <Route path="p/:projectId" element={<PortalProgress />} />
          <Route path="p/:projectId/photos" element={<PortalPhotos />} />
          <Route path="p/:projectId/approvals" element={<PortalApprovals />} />
          <Route path="p/:projectId/change-orders/:orderId" element={<PortalChangeOrder />} />
          <Route path="p/:projectId/designs/:designId" element={<PortalDesign />} />
          <Route path="p/:projectId/acceptances/:acceptanceId" element={<PortalAcceptance />} />
          <Route path="p/:projectId/payments" element={<PortalPayments />} />
          <Route path="p/:projectId/warranty" element={<PortalWarranty />} />
          <Route path="account" element={<PortalAccount />} />
        </Route>

        <Route element={<ProtectedRoute area="internal"><AppShell /></ProtectedRoute>}>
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
