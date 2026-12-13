import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  Inbox,
  PlusCircle,
  Sparkles,
  Users,
  Eye,
} from 'lucide-react'
import { api } from '../lib/api'
import type { DashboardData, ProjectCard } from '../types/api'
import { useAuth } from '../context/AuthContext'
import { ProjectCardItem } from '../components/ProjectCardItem'
import { formatEnum, statusBadgeClass } from '../lib/formatters'

export function DashboardPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get<DashboardData>('/dashboard'),
  })

  const saveMutation = useMutation({
    mutationFn: async (project: ProjectCard) => {
      if (project.isSaved) {
        await api.delete(`/projects/${project.id}/save`)
      } else {
        await api.post(`/projects/${project.id}/save`)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  if (isLoading || !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-200 rounded" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-24 bg-slate-200 rounded-xl" />)}
        </div>
      </div>
    )
  }

  const stats = [
    { label: 'Recommended Matches', value: data.recommendedProjects.length, icon: Sparkles, to: '/recommended' },
    { label: 'Created Projects', value: data.createdProjects.length, icon: FolderKanban, to: '/my-projects' },
    { label: 'Pending Requests', value: data.pendingRequests.length, icon: Inbox, to: '/requests' },
    { label: 'Active Teams', value: data.activeTeams.length, icon: Users, to: '/teams' },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">Welcome back, {user?.fullName}</h1>
          <p className="text-sm text-slate-600 mt-1">
            Your live collaboration overview, team progress, and tailored project recommendations.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {user && user.skills.length === 0 && (
            <Link to="/skills" className="pb-btn-secondary">
              Add Skills for Better Matches
            </Link>
          )}
          <Link to="/projects/new" className="pb-btn-primary">
            <PlusCircle className="h-4 w-4" /> Create Project
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <Link key={s.label} to={s.to} className="pb-card p-5 hover:border-brand-300 transition flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">{s.label}</p>
                <p className="text-2xl font-bold text-navy-950 mt-1">{s.value}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-navy-50 text-navy-800 flex items-center justify-center">
                <Icon className="h-5 w-5" />
              </div>
            </Link>
          )
        })}
      </div>

      {/* Recommended Projects */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-navy-950">Recommended Projects</h2>
            <p className="text-xs text-slate-500">Ranked using your skills, interests, experience, and availability weights</p>
          </div>
          <Link to="/recommended" className="text-sm font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
            See full explanations <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {data.recommendedProjects.length === 0 ? (
          <div className="pb-card p-8 text-center text-sm text-slate-500">
            No open project recommendations found yet. <Link to="/explore" className="text-brand-600 font-semibold">Explore all projects</Link>.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {data.recommendedProjects.map((project) => (
              <ProjectCardItem
                key={project.id}
                project={project}
                onToggleSave={(p) => saveMutation.mutate(p)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Active Teams & Pending Requests */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="pb-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
              <Users className="h-4 w-4 text-brand-600" /> Active Teams
            </h2>
            <Link to="/teams" className="text-xs font-semibold text-brand-600 hover:text-brand-700">Manage Teams</Link>
          </div>

          {data.activeTeams.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">You have not joined any project teams yet.</p>
          ) : (
            <div className="space-y-3">
              {data.activeTeams.map((team) => (
                <Link
                  key={team.projectId}
                  to={`/projects/${team.projectId}/workspace`}
                  className="block rounded-lg border border-slate-200 p-3.5 hover:border-brand-300 hover:bg-slate-50/60 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-sm text-navy-900 truncate">{team.projectTitle}</p>
                    <span className={`px-2 py-0.5 text-[11px] font-medium rounded border ${statusBadgeClass(team.status)}`}>
                      {formatEnum(team.status)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span>Role: <strong className="text-navy-800">{team.myRole}</strong></span>
                    <span>{team.completedTasks}/{team.totalTasks} tasks ({team.completionPercentage}%)</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-brand-600 rounded-full" style={{ width: `${team.completionPercentage}%` }} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="pb-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-600" /> Pending Collaboration Requests
            </h2>
            <Link to="/requests" className="text-xs font-semibold text-brand-600 hover:text-brand-700">Review All</Link>
          </div>

          {data.pendingRequests.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No pending collaboration requests right now.</p>
          ) : (
            <div className="space-y-3">
              {data.pendingRequests.slice(0, 4).map((req) => (
                <Link
                  key={req.id}
                  to="/requests"
                  className="block rounded-lg border border-slate-200 p-3.5 hover:border-brand-300 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-navy-900 truncate">{req.projectTitle}</p>
                    <span className={`px-2 py-0.5 text-[11px] font-medium rounded border ${statusBadgeClass(req.status)}`}>
                      {req.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Applicant: <span className="font-medium">{req.applicant.fullName}</span>
                    {req.proposedRole ? ` · ${req.proposedRole}` : ''}
                  </p>
                </Link>
              ))}
            </div>
          )}

          {data.acceptedInvitations.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" /> Accepted Applications & Invitations
              </h3>
              {data.acceptedInvitations.slice(0, 3).map((acc) => (
                <Link
                  key={acc.id}
                  to={`/projects/${acc.projectId}/workspace`}
                  className="flex items-center justify-between text-xs text-slate-700 hover:text-brand-600 py-1"
                >
                  <span className="truncate font-medium">{acc.projectTitle}</span>
                  <span className="text-emerald-700 font-semibold shrink-0">Open Workspace →</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Created Projects & Recently Viewed */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="pb-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-950">Projects Created by You</h2>
            <Link to="/my-projects" className="text-xs font-semibold text-brand-600">View All</Link>
          </div>
          {data.createdProjects.length === 0 ? (
            <p className="text-sm text-slate-500 py-3">
              You haven&apos;t created a project yet. <Link to="/projects/new" className="text-brand-600 font-semibold">Launch your first idea</Link>.
            </p>
          ) : (
            <div className="space-y-3">
              {data.createdProjects.slice(0, 4).map((p) => (
                <div key={p.id} className="rounded-lg border border-slate-200 p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <Link to={`/projects/${p.id}`} className="text-sm font-semibold text-navy-900 hover:text-brand-600 truncate block">
                      {p.title}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {p.currentMemberCount}/{p.teamSizeLimit} members · {formatEnum(p.status)}
                    </p>
                  </div>
                  <Link to={`/projects/${p.id}/workspace`} className="pb-btn-secondary py-1.5 px-3 text-xs shrink-0">
                    Workspace
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="pb-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
              <Eye className="h-4 w-4 text-slate-500" /> Recently Viewed Projects
            </h2>
          </div>
          {data.recentlyViewedProjects.length === 0 ? (
            <p className="text-sm text-slate-500 py-3">Projects you inspect will appear here for quick access.</p>
          ) : (
            <div className="space-y-3">
              {data.recentlyViewedProjects.map((p) => (
                <Link
                  key={p.id}
                  to={`/projects/${p.id}`}
                  className="block rounded-lg border border-slate-200 p-3.5 hover:border-brand-300 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-navy-900 truncate">{p.title}</span>
                    <span className="text-xs text-slate-500 shrink-0">{formatEnum(p.category)}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-1">{p.description}</p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
