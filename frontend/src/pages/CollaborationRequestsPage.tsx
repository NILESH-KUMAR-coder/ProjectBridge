import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Inbox, Mail, Send, Undo2, X } from 'lucide-react'
import { api, ApiError } from '../lib/api'
import type { CollaborationRequest, MyRequestsResponse } from '../types/api'
import { Avatar } from '../components/Avatar'
import { MatchBreakdownCard } from '../components/MatchBreakdownCard'
import { formatDateTime, statusBadgeClass } from '../lib/formatters'

export function CollaborationRequestsPage() {
  const queryClient = useQueryClient()
  const [tab, setTab] = useState<'incoming' | 'outgoing' | 'invitations'>('incoming')
  const [roleOverrides, setRoleOverrides] = useState<Record<number, string>>({})
  const [expandedMatchId, setExpandedMatchId] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['my-requests'],
    queryFn: () => api.get<MyRequestsResponse>('/users/me/requests'),
  })

  const acceptMutation = useMutation({
    mutationFn: ({ id, assignedRole }: { id: number; assignedRole?: string }) =>
      api.patch(`/requests/${id}/accept`, { assignedRole }),
    onSuccess: () => {
      setActionError(null)
      queryClient.invalidateQueries({ queryKey: ['my-requests'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['my-teams'] })
    },
    onError: (err) => {
      setActionError(err instanceof ApiError ? err.message : 'Unable to accept request')
    },
  })

  const rejectMutation = useMutation({
    mutationFn: (id: number) => api.patch(`/requests/${id}/reject`),
    onSuccess: () => {
      setActionError(null)
      queryClient.invalidateQueries({ queryKey: ['my-requests'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  const withdrawMutation = useMutation({
    mutationFn: (id: number) => api.patch(`/requests/${id}/withdraw`),
    onSuccess: () => {
      setActionError(null)
      queryClient.invalidateQueries({ queryKey: ['my-requests'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  const incoming = data?.incomingApplications ?? []
  const outgoing = data?.outgoingApplications ?? []
  const invitations = data?.invitations ?? []

  const activeList: CollaborationRequest[] =
    tab === 'incoming' ? incoming : tab === 'outgoing' ? outgoing : invitations

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Collaboration Requests</h1>
        <p className="text-sm text-slate-600 mt-1">
          Review incoming applications with transparent compatibility breakdowns, track your submissions, and respond to invitations.
        </p>
      </div>

      {actionError && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">{actionError}</div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setTab('incoming')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold ${
            tab === 'incoming' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Inbox className="h-4 w-4" /> Incoming to My Projects ({incoming.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('outgoing')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold ${
            tab === 'outgoing' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Send className="h-4 w-4" /> My Applications ({outgoing.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('invitations')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold ${
            tab === 'invitations' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Mail className="h-4 w-4" /> Received Invitations ({invitations.length})
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => <div key={i} className="h-40 bg-slate-200 rounded-xl animate-pulse" />)}
        </div>
      ) : activeList.length === 0 ? (
        <div className="pb-card p-10 text-center space-y-2">
          <p className="font-semibold text-navy-900">No requests in this view</p>
          <p className="text-sm text-slate-500">
            {tab === 'incoming'
              ? 'Applications submitted to projects you own will appear here.'
              : tab === 'outgoing'
              ? 'Apply to open projects from Explore or Recommended to track your requests here.'
              : 'Direct invitations from project owners will appear here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {activeList.map((req) => {
            const isPending = req.status === 'PENDING'
            const isMatchOpen = expandedMatchId === req.id
            return (
              <div key={req.id} className="pb-card p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Avatar name={req.applicant.fullName} avatarUrl={req.applicant.avatarUrl} size="lg" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link to={`/users/${req.applicant.id}`} className="text-base font-bold text-navy-900 hover:text-brand-600">
                          {req.applicant.fullName}
                        </Link>
                        <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${statusBadgeClass(req.status)}`}>
                          {req.status}
                        </span>
                        {req.matchExplanation && (
                          <span className="rounded-full bg-brand-50 border border-brand-200 text-brand-700 px-2.5 py-0.5 text-xs font-bold">
                            {req.matchExplanation.overallScore}% Compatibility
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Project:{' '}
                        <Link to={`/projects/${req.projectId}`} className="font-semibold text-navy-800 hover:underline">
                          {req.projectTitle}
                        </Link>{' '}
                        · Team {req.currentMemberCount}/{req.teamSizeLimit} · {formatDateTime(req.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {req.matchExplanation && (
                      <button
                        type="button"
                        onClick={() => setExpandedMatchId(isMatchOpen ? null : req.id)}
                        className="pb-btn-secondary py-1.5 px-3 text-xs"
                      >
                        {isMatchOpen ? 'Hide Match Details' : 'Compatibility Details'}
                      </button>
                    )}

                    {(tab === 'incoming' || tab === 'invitations') && isPending && (
                      <>
                        <input
                          type="text"
                          placeholder={req.proposedRole || 'Assigned role'}
                          value={roleOverrides[req.id] ?? ''}
                          onChange={(e) => setRoleOverrides((prev) => ({ ...prev, [req.id]: e.target.value }))}
                          className="pb-input w-40 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            acceptMutation.mutate({
                              id: req.id,
                              assignedRole: roleOverrides[req.id] || req.proposedRole || 'Contributor',
                            })
                          }
                          disabled={acceptMutation.isPending}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          <Check className="h-3.5 w-3.5" /> Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectMutation.mutate(req.id)}
                          disabled={rejectMutation.isPending}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700"
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                      </>
                    )}

                    {tab === 'outgoing' && isPending && (
                      <button
                        type="button"
                        onClick={() => withdrawMutation.mutate(req.id)}
                        className="pb-btn-secondary py-1.5 px-3 text-xs text-slate-700"
                      >
                        <Undo2 className="h-3.5 w-3.5" /> Withdraw
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs bg-slate-50 rounded-lg border border-slate-200/70 p-3.5">
                  <div>
                    <span className="font-semibold text-navy-900 block mb-0.5">Introduction</span>
                    <p className="text-slate-600">{req.introduction}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-navy-900 block mb-0.5">Relevant Skills</span>
                    <p className="text-slate-600">{req.relevantSkills}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-navy-900 block mb-0.5">Reason for Joining</span>
                    <p className="text-slate-600">{req.reasonForJoining}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-navy-900 block mb-0.5">Proposed Contribution</span>
                    <p className="text-slate-600">{req.proposedContribution}</p>
                  </div>
                </div>

                {isMatchOpen && req.matchExplanation && (
                  <MatchBreakdownCard match={req.matchExplanation} />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
