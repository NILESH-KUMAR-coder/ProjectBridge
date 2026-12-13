import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, CheckCheck, CheckCircle2 } from 'lucide-react'
import { api } from '../lib/api'
import type { NotificationsResponse } from '../types/api'
import { formatDateTime, formatEnum } from '../lib/formatters'

export function NotificationsPage() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get<NotificationsResponse>('/notifications'),
  })

  const markReadMutation = useMutation({
    mutationFn: (id: number) => api.patch(`/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  const markAllMutation = useMutation({
    mutationFn: () => api.patch('/notifications/read-all'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  const items = data?.items ?? []
  const unreadCount = data?.unreadCount ?? 0

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-950 flex items-center gap-2">
            <Bell className="h-6 w-6 text-brand-600" /> Notifications
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Stay updated on collaboration requests, team decisions, assigned tasks, and approaching deadlines.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllMutation.mutate()}
            disabled={markAllMutation.isPending}
            className="pb-btn-secondary py-2 px-3.5 text-xs"
          >
            <CheckCheck className="h-4 w-4" /> Mark All Read ({unreadCount})
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-slate-200 rounded-xl animate-pulse" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="pb-card p-10 text-center space-y-2">
          <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
          <p className="font-semibold text-navy-900">You&apos;re all caught up</p>
          <p className="text-sm text-slate-500">Notifications will appear here when teammates interact with your projects.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className={`pb-card p-4 flex flex-wrap items-start justify-between gap-4 transition ${
                item.isRead ? 'bg-white' : 'bg-brand-50/40 border-brand-200'
              }`}
            >
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {!item.isRead && <span className="h-2 w-2 rounded-full bg-brand-600 shrink-0" />}
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {formatEnum(item.type)}
                  </span>
                  <span className="text-[11px] text-slate-400">· {formatDateTime(item.createdAt)}</span>
                </div>
                <p className="text-sm font-bold text-navy-950">{item.title}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{item.message}</p>
                {item.link && (
                  <Link
                    to={item.link}
                    onClick={() => {
                      if (!item.isRead) markReadMutation.mutate(item.id)
                    }}
                    className="inline-block pt-1 text-xs font-semibold text-brand-600 hover:underline"
                  >
                    View details →
                  </Link>
                )}
              </div>

              {!item.isRead && (
                <button
                  type="button"
                  onClick={() => markReadMutation.mutate(item.id)}
                  className="pb-btn-secondary py-1.5 px-3 text-xs shrink-0"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
