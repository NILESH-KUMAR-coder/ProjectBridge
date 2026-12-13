import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FolderKanban, LogOut, MessageSquare, Shield, UserMinus, Users } from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import type { TeamSummary } from '../types/api'
import { Avatar } from '../components/Avatar'
import { formatEnum, statusBadgeClass } from '../lib/formatters'

export function MyTeamsPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [editingRoleKey, setEditingRoleKey] = useState<string | null>(null)
  const [roleDraft, setRoleDraft] = useState('')

  const { data: teams = [], isLoading } = useQuery({
    queryKey: ['my-teams'],
    queryFn: () => api.get<TeamSummary[]>('/users/me/teams'),
  })

  const updateRoleMutation = useMutation({
    mutationFn: ({ projectId, userId, projectRole }: { projectId: number; userId: number; projectRole: string }) =>
      api.patch(`/projects/${projectId}/members/${userId}`, { projectRole }),
    onSuccess: () => {
      setEditingRoleKey(null)
      queryClient.invalidateQueries({ queryKey: ['my-teams'] })
    },
  })

  const removeOrLeaveMutation = useMutation({
    mutationFn: ({ projectId, userId }: { projectId: number; userId: number }) =>
      api.delete(`/projects/${projectId}/members/${userId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-teams'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950 flex items-center gap-2">
          <Users className="h-6 w-6 text-brand-600" /> My Teams
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage your active project teams, assign roles, track progress, and jump straight into workspaces.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => <div key={i} className="h-48 bg-slate-200 rounded-xl animate-pulse" />)}
        </div>
      ) : teams.length === 0 ? (
        <div className="pb-card p-10 text-center space-y-3">
          <p className="font-semibold text-navy-900">You are not in any active project teams yet</p>
          <p className="text-sm text-slate-500">Create a project or apply to join an open team to get started.</p>
          <Link to="/explore" className="pb-btn-primary">Explore Open Projects</Link>
        </div>
      ) : (
        <div className="space-y-6">
          {teams.map((team) => (
            <div key={team.projectId} className="pb-card p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-navy-50 text-navy-800 px-2.5 py-0.5 text-xs font-semibold">
                      {formatEnum(team.category)}
                    </span>
                    <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${statusBadgeClass(team.status)}`}>
                      {formatEnum(team.status)}
                    </span>
                    <span className="text-xs text-slate-500">
                      {team.memberCount}/{team.teamSizeLimit} members · Your Role: <strong className="text-navy-900">{team.myRole}</strong>
                    </span>
                  </div>
                  <Link to={`/projects/${team.projectId}`} className="text-xl font-bold text-navy-950 hover:text-brand-600 mt-1 inline-block">
                    {team.projectTitle}
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link to={`/projects/${team.projectId}/workspace`} className="pb-btn-primary py-2 px-3.5 text-xs">
                    <FolderKanban className="h-3.5 w-3.5" /> Workspace
                  </Link>
                  <Link to={`/projects/${team.projectId}/discussions`} className="pb-btn-secondary py-2 px-3 text-xs">
                    <MessageSquare className="h-3.5 w-3.5" /> Discussions
                  </Link>
                  {!team.isOwner && user && (
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Leave team "${team.projectTitle}"?`)) {
                          removeOrLeaveMutation.mutate({ projectId: team.projectId, userId: user.id })
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Leave Team
                    </button>
                  )}
                </div>
              </div>

              {/* Progress */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium text-slate-600">
                  <span>Task Completion Progress</span>
                  <span className="font-bold text-navy-900">
                    {team.completedTasks}/{team.totalTasks} tasks ({team.completionPercentage}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-brand-600 rounded-full transition-all" style={{ width: `${team.completionPercentage}%` }} />
                </div>
              </div>

              {/* Member Roster */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {team.members.map((member) => {
                  const roleKey = `${team.projectId}-${member.userId}`
                  const isEditingThis = editingRoleKey === roleKey
                  return (
                    <div key={member.id} className="rounded-lg border border-slate-200 p-3 flex flex-col justify-between gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <Link to={`/users/${member.userId}`} className="flex items-center gap-2.5 min-w-0 hover:opacity-80">
                          <Avatar name={member.fullName} avatarUrl={member.avatarUrl} size="md" />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-navy-900 truncate flex items-center gap-1">
                              {member.fullName}
                              {member.isOwner && <Shield className="h-3.5 w-3.5 text-brand-600 shrink-0" />}
                            </p>
                            <p className="text-xs text-slate-500 truncate">{member.projectRole}</p>
                          </div>
                        </Link>
                      </div>

                      {team.isOwner && !member.isOwner && (
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                          {isEditingThis ? (
                            <div className="flex items-center gap-1 w-full">
                              <input
                                value={roleDraft}
                                onChange={(e) => setRoleDraft(e.target.value)}
                                className="pb-input py-1 px-2 text-xs"
                                placeholder="Role title"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateRoleMutation.mutate({
                                    projectId: team.projectId,
                                    userId: member.userId,
                                    projectRole: roleDraft,
                                  })
                                }
                                className="pb-btn-primary py-1 px-2 text-xs"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingRoleKey(roleKey)
                                  setRoleDraft(member.projectRole)
                                }}
                                className="text-xs font-medium text-brand-600 hover:underline"
                              >
                                Edit Role
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(`Remove ${member.fullName} from this team?`)) {
                                    removeOrLeaveMutation.mutate({ projectId: team.projectId, userId: member.userId })
                                  }
                                }}
                                className="text-xs font-medium text-rose-600 hover:underline inline-flex items-center gap-1"
                              >
                                <UserMinus className="h-3 w-3" /> Remove
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
