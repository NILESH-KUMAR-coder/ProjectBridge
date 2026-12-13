import { Link, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import { AppLayout } from './components/AppLayout'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { DashboardPage } from './pages/DashboardPage'
import { ExploreProjectsPage } from './pages/ExploreProjectsPage'
import { RecommendedProjectsPage } from './pages/RecommendedProjectsPage'
import { MyProjectsPage } from './pages/MyProjectsPage'
import { CreateProjectPage } from './pages/CreateProjectPage'
import { ProjectDetailPage } from './pages/ProjectDetailPage'
import { CollaborationRequestsPage } from './pages/CollaborationRequestsPage'
import { MyTeamsPage } from './pages/MyTeamsPage'
import { WorkspacePage } from './pages/WorkspacePage'
import { DiscussionsPage } from './pages/DiscussionsPage'
import { NotificationsPage } from './pages/NotificationsPage'
import { ProfilePage } from './pages/ProfilePage'
import { SkillsPage } from './pages/SkillsPage'
import { SettingsPage } from './pages/SettingsPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm font-medium text-slate-500">
        Loading ProjectBridge...
      </div>
    )
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

function OptionalAuthLayout() {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm font-medium text-slate-500">
        Loading ProjectBridge...
      </div>
    )
  }
  if (isAuthenticated) {
    return <AppLayout />
  }
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 px-6 h-14 flex items-center justify-between">
        <Link to="/" className="font-bold text-navy-950">ProjectBridge</Link>
        <div className="flex gap-4 text-sm items-center">
          <Link to="/explore" className="font-medium text-slate-600 hover:text-navy-900">Explore</Link>
          <Link to="/login" className="font-medium text-slate-600 hover:text-navy-900">Sign In</Link>
          <Link to="/register" className="pb-btn-primary py-1.5 px-3 text-xs">Create Account</Link>
        </div>
      </header>
      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  )
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Publicly browsable routes with adaptive layout */}
      <Route element={<OptionalAuthLayout />}>
        <Route path="/explore" element={<ExploreProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectDetailPage />} />
      </Route>

      {/* Protected authenticated routes */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/recommended" element={<RecommendedProjectsPage />} />
        <Route path="/my-projects" element={<MyProjectsPage />} />
        <Route path="/projects/new" element={<CreateProjectPage />} />
        <Route path="/projects/:id/edit" element={<CreateProjectPage />} />
        <Route path="/requests" element={<CollaborationRequestsPage />} />
        <Route path="/teams" element={<MyTeamsPage />} />
        <Route path="/projects/:id/workspace" element={<WorkspacePage />} />
        <Route path="/projects/:id/tasks" element={<WorkspacePage initialTab="tasks" />} />
        <Route path="/projects/:id/discussions" element={<DiscussionsPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/users/:id" element={<ProfilePage />} />
        <Route path="/skills" element={<SkillsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
