import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Edit3, Megaphone, MessageSquare, Pin, Reply, Send, Trash2 } from 'lucide-react'
import { api, ApiError } from '../lib/api'
import type { Discussion } from '../types/api'
import { Avatar } from '../components/Avatar'
import { formatDateTime } from '../lib/formatters'

export function DiscussionsPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [isImportant, setIsImportant] = useState(false)
  const [postError, setPostError] = useState<string | null>(null)

  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({})
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')

  const { data: discussions = [], isLoading, error } = useQuery({
    queryKey: ['discussions', id],
    queryFn: () => api.get<Discussion[]>(`/projects/${id}/discussions`),
    enabled: !!id,
  })

  const createMutation = useMutation({
    mutationFn: () => api.post(`/projects/${id}/discussions`, { title, content, isImportant }),
    onSuccess: () => {
      setTitle('')
      setContent('')
      setIsImportant(false)
      setPostError(null)
      queryClient.invalidateQueries({ queryKey: ['discussions', id] })
    },
    onError: (err) => setPostError(err instanceof ApiError ? err.message : 'Unable to post discussion'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ discussionId, isImp }: { discussionId: number; isImp: boolean }) =>
      api.put(`/discussions/${discussionId}`, { title: editTitle, content: editContent, isImportant: isImp }),
    onSuccess: () => {
      setEditingId(null)
      queryClient.invalidateQueries({ queryKey: ['discussions', id] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (discussionId: number) => api.delete(`/discussions/${discussionId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['discussions', id] }),
  })

  const replyMutation = useMutation({
    mutationFn: ({ discussionId, text }: { discussionId: number; text: string }) =>
      api.post(`/discussions/${discussionId}/replies`, { content: text }),
    onSuccess: (_, vars) => {
      setReplyDrafts((prev) => ({ ...prev, [vars.discussionId]: '' }))
      queryClient.invalidateQueries({ queryKey: ['discussions', id] })
    },
  })

  const deleteReplyMutation = useMutation({
    mutationFn: (replyId: number) => api.delete(`/replies/${replyId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['discussions', id] }),
  })

  if (isLoading) {
    return <div className="h-72 bg-slate-200 rounded-xl animate-pulse" />
  }

  if (error) {
    return (
      <div className="pb-card p-10 text-center space-y-3 max-w-xl mx-auto">
        <p className="font-bold text-navy-900">Team Discussions Unavailable</p>
        <p className="text-sm text-slate-600">{error instanceof ApiError ? error.message : 'Only accepted team members can access project discussions.'}</p>
        <Link to={`/projects/${id}`} className="pb-btn-primary">Back to Project</Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to={`/projects/${id}/workspace`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-900">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Team Workspace
          </Link>
          <h1 className="text-2xl font-bold text-navy-950 mt-1 flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-brand-600" /> Project Discussion Board
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Persistent team discussions backed by the project database.
          </p>
        </div>
      </div>

      {/* New Post */}
      <div className="pb-card p-5 space-y-3">
        <h2 className="text-sm font-bold text-navy-900">Start a Discussion</h2>
        {postError && <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">{postError}</div>}
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Topic title..."
          className="pb-input"
        />
        <textarea
          rows={3}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share progress updates, technical questions, or decisions..."
          className="pb-input"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isImportant}
              onChange={(e) => setIsImportant(e.target.checked)}
              className="rounded border-slate-300 text-brand-600"
            />
            <Megaphone className="h-3.5 w-3.5 text-brand-600" />
            Mark as Important Update (notifies all team members)
          </label>
          <button
            type="button"
            disabled={!title.trim() || !content.trim() || createMutation.isPending}
            onClick={() => createMutation.mutate()}
            className="pb-btn-primary py-2 px-4 text-xs"
          >
            <Send className="h-3.5 w-3.5" /> Post Message
          </button>
        </div>
      </div>

      {/* Discussion Threads */}
      {discussions.length === 0 ? (
        <div className="pb-card p-10 text-center text-sm text-slate-500">No discussions posted yet. Start the conversation above!</div>
      ) : (
        <div className="space-y-4">
          {discussions.map((d) => {
            const isEditing = editingId === d.id
            return (
              <div key={d.id} className="pb-card p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={d.authorName} avatarUrl={d.authorAvatarUrl} size="md" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link to={`/users/${d.authorId}`} className="text-sm font-bold text-navy-900 hover:text-brand-600">
                          {d.authorName}
                        </Link>
                        <span className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">{d.authorRole}</span>
                        {d.isImportant && (
                          <span className="inline-flex items-center gap-1 text-[11px] bg-brand-50 text-brand-700 border border-brand-200 px-2 py-0.5 rounded font-semibold">
                            <Pin className="h-3 w-3" /> Important Update
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{formatDateTime(d.createdAt)}</p>
                    </div>
                  </div>

                  {d.canEdit && !isEditing && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(d.id)
                          setEditTitle(d.title)
                          setEditContent(d.content)
                        }}
                        className="p-1.5 text-slate-400 hover:text-navy-900 rounded"
                        aria-label="Edit discussion"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMutation.mutate(d.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                        aria-label="Delete discussion"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-2">
                    <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="pb-input" />
                    <textarea rows={3} value={editContent} onChange={(e) => setEditContent(e.target.value)} className="pb-input" />
                    <div className="flex gap-2 justify-end">
                      <button type="button" onClick={() => setEditingId(null)} className="pb-btn-secondary py-1.5 px-3 text-xs">Cancel</button>
                      <button
                        type="button"
                        onClick={() => updateMutation.mutate({ discussionId: d.id, isImp: d.isImportant })}
                        className="pb-btn-primary py-1.5 px-3 text-xs"
                      >
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h3 className="text-base font-bold text-navy-950">{d.title}</h3>
                    <p className="mt-1 text-sm text-slate-700 whitespace-pre-line leading-relaxed">{d.content}</p>
                  </div>
                )}

                {/* Replies */}
                <div className="pl-4 sm:pl-6 border-l-2 border-slate-200 space-y-3">
                  {d.replies.map((reply) => (
                    <div key={reply.id} className="bg-slate-50 rounded-lg p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <Avatar name={reply.authorName} avatarUrl={reply.authorAvatarUrl} size="sm" />
                          <span className="font-semibold text-navy-900">{reply.authorName}</span>
                          <span className="text-slate-400">{reply.authorRole} · {formatDateTime(reply.createdAt)}</span>
                        </div>
                        {reply.canEdit && (
                          <button
                            type="button"
                            onClick={() => deleteReplyMutation.mutate(reply.id)}
                            className="text-slate-400 hover:text-rose-600 p-1"
                            aria-label="Delete reply"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-700 pl-9">{reply.content}</p>
                    </div>
                  ))}

                  <div className="flex gap-2 pt-1">
                    <input
                      value={replyDrafts[d.id] ?? ''}
                      onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [d.id]: e.target.value }))}
                      placeholder="Write a reply..."
                      className="pb-input py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={!(replyDrafts[d.id] ?? '').trim() || replyMutation.isPending}
                      onClick={() => replyMutation.mutate({ discussionId: d.id, text: replyDrafts[d.id] })}
                      className="pb-btn-secondary py-1.5 px-3 text-xs shrink-0"
                    >
                      <Reply className="h-3.5 w-3.5" /> Reply
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
