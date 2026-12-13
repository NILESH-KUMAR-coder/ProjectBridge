import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Bell,
  Compass,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Settings,
  Sparkles,
  User,
  Users,
  X,
  Layers,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import type { NotificationsResponse } from '../types/api'
import { Avatar } from './Avatar'

export function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const { data: notificationsData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get<NotificationsResponse>('/notifications'),
    enabled: !!user,
    refetchInterval: 30000,
  })

  const unreadCount = notificationsData?.unreadCount ?? 0

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/explore', label: 'Explore Projects', icon: Compass },
    { to: '/recommended', label: 'Recommended', icon: Sparkles },
    { to: '/my-projects', label: 'My Projects', icon: FolderKanban },
    { to: '/requests', label: 'Collaboration Requests', icon: Inbox },
    { to: '/teams', label: 'My Teams', icon: Users },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { to: '/profile', label: 'Profile', icon: User },
    { to: '/settings', label: 'Settings', icon: Settings },
  ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-navy-950 text-white border-r border-navy-900">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-navy-900">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-brand-600 flex items-center justify-center">
              <Layers className="h-4 w-4 text-white" />
            </div>
            <span className="text-base font-bold tracking-tight">ProjectBridge</span>
          </Link>
        </div>

        <div className="p-4">
          <Link
            to="/projects/new"
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-500 px-3.5 py-2.5 text-sm font-semibold text-white transition"
          >
            <PlusCircle className="h-4 w-4" />
            New Project
          </Link>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto" aria-label="Main Navigation">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-navy-800 text-white'
                      : 'text-navy-200 hover:bg-navy-900 hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-brand-600 text-white text-xs font-bold">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        {user && (
          <div className="p-4 border-t border-navy-900 space-y-3">
            <Link to="/profile" className="flex items-center gap-3 hover:opacity-90">
              <Avatar name={user.fullName} avatarUrl={user.avatarUrl} size="md" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user.fullName}</p>
                <p className="text-xs text-navy-300 truncate">{user.preferredCollaborationRole || user.backgroundType}</p>
              </div>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-navy-800 bg-navy-900/60 hover:bg-navy-800 px-3 py-2 text-xs font-medium text-navy-200 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 font-bold text-navy-900">
            <div className="h-7 w-7 rounded-md bg-brand-600 flex items-center justify-center text-white">
              <Layers className="h-4 w-4" />
            </div>
            ProjectBridge
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/notifications" className="relative p-2 text-slate-600">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-brand-600" />
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-navy-950 text-white px-4 py-3 space-y-1 border-b border-navy-800">
            <Link
              to="/projects/new"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white mb-2"
            >
              <PlusCircle className="h-4 w-4" /> New Project
            </Link>
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium ${
                      isActive ? 'bg-navy-800 text-white' : 'text-navy-200'
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-brand-600 text-xs font-bold">{item.badge}</span>
                  )}
                </NavLink>
              )
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-navy-200 hover:bg-navy-900"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
