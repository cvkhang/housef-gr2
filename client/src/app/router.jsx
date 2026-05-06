import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import AppShell from './layouts/AppShell'
import Dashboard from '../features/dashboard/pages/Dashboard'
import ActivityLog from '../features/dashboard/pages/ActivityLog'
import ProjectsList from '../features/projects/pages/ProjectsList'
import ProjectDetail from '../features/projects/pages/ProjectDetail'
import Tasks from '../features/tasks/pages/Tasks'
import TaskDetail from '../features/tasks/pages/TaskDetail'
import UsersList from '../features/users/pages/UsersList'
import { Reports } from '../features/reports/pages/Reports'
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
    <>
      <Routes location={backgroundLocation || location}>
        <Route path="/login" element={<Login />} />
        
        <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/projects" element={<ProjectsList />} />
          <Route path="/projects/:projectId" element={<ProjectDetail />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/tasks/:taskId" element={<TaskDetail />} />
          <Route path="/users" element={<UsersList />} />
          <Route path="/activity-log" element={<ActivityLog />} />
          <Route path="/reports" element={<Reports />} />
          
          <Route path="/settings" element={<div className="text-center p-20 text-on-surface-variant">Settings (In Development)</div>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {backgroundLocation && (
        <Routes>
           <Route path="/tasks/:taskId" element={<TaskDetail />} />
        </Routes>
      )}
    </>
  )
}

export default AppRouter
