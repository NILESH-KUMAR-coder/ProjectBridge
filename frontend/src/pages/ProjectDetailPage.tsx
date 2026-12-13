import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  FolderKanban,
  Send,
  Trash2,
  Users,
} from 'lucide-react'
import { api, ApiError } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import type { ProjectDetail } from '../types/api'
import { Avatar } from '../components/Avatar'
import { MatchBreakdownCard } from '../components/MatchBreakdownCard'
import { formatDate, formatEnum, statusBadgeClass } from '../lib/formatters'

interface ApplyFormValues {
  introduction: string
  relevantSkills: string
  reasonForJoining: string
  proposedContribution: string
  proposedRole: string
  message: string
}

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { isAuthenticated, user } = useAuth()
  const [showApplyForm, setShowApplyForm] = useState(false)
  const [applyError, setApplyError] = useState<string | null>(null)
  const [applySuccess, setApplySuccess] = useState(false)

  const { data: project, isLoading } = useQuery({
    queryKey: ['project-detail', id],
    queryFn: () => api.get<ProjectDetail>(`/projects/${id}`),
    enabled: !!id,
  })

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ApplyFormValues>({
    defaultValues: {
      relevantSkills: user?.skills.map((s) => s.skillName).join(', ') ?? '',
      proposedRole: user?.preferredCollaborationRole ?? '',
    },
  })

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!project) return
      if (project.isSaved) {
        await api.delete(`/projects/${project.id}/save`)
      } else {
        await api.post(`/projects/${project.id}/save`)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project-detail', id] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/projects/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects-discover'] })
      navigate('/my-projects')
    },
  })

  const onApply = async (values: ApplyFormValues) => {
    setApplyError(null)
    try {
      await api.post(`/projects/${id}/requests`, values)
      setApplySuccess(true)
      setShowApplyForm(false)
      queryClient.invalidateQueries({ queryKey: ['project-detail', id] })
      queryClient.invalidateQueries({ queryKey: ['my-requests'] })
    } catch (err) {
      setApplyError(err instanceof ApiError ? err.message : 'Could not submit application')
    }
  }

  if (isLoading || !project) {
    return <div className="h-96 bg-slate-200 rounded-xl animate-pulse" />
  }

  const isFull = project.currentMemberCount >= project.teamSizeLimit
  const canApply =
    isAuthenticated &&
    !project.isOwner &&
    !project.isMember &&
    project.myRequestStatus !== 'PENDING' &&
    !isFull &&
    project.status !== 'COMPLETED' &&
    project.status !== 'ARCHIVED'

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <Link to="/explore" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900">
          <ArrowLeft className="h-4 w-4" /> Back to Explore
        </Link>

        <div className="flex items-center gap-2">
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => saveMutation.mutate()}
              className={project.isSaved ? 'pb-btn-primary py-2 px-3 text-xs' : 'pb-btn-secondary py-2 px-3 text-xs'}
            >
              <Bookmark className={`h-3.5 w-3.5 ${project.isSaved ? 'fill-current' : ''}`} />
              {project.isSaved ? 'Saved' : 'Save'}
            </button>
          )}
          {project.isMember && (
            <Link to={`/projects/${project.id}/workspace`} className="pb-btn-accent py-2 px-3.5 text-xs">
              <FolderKanban className="h-3.5 w-3.5" /> Open Team Workspace
            </Link>
          )}
          {project.isOwner && (
            <>
              <Link to={`/projects/${project.id}/edit`} className="pb-btn-secondary py-2 px-3 text-xs">
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Delete this project permanently?')) {
                    deleteMutation.mutate()
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Header Card */}
      <div className="pb-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-navy-50 text-navy-800 px-2.5 py-0.5 text-xs font-semibold">
            {formatEnum(project.category)}
          </span>
          <span className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClass(project.status)}`}>
            {formatEnum(project.status)}
          </span>
          <span className="rounded-md bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-medium">
            Stage: {formatEnum(project.stage)}
          </span>
          <span className="rounded-md bg-slate-100 text-slate-700 px-2.5 py-0.5 text-xs font-medium">
            {formatEnum(project.collaborationType)}
          </span>
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950">{project.title}</h1>
          <p className="mt-3 text-slate-700 leading-relaxed">{project.description}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-100 text-sm">
          <div>
            <span className="text-xs text-slate-500 flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Team Size</span>
            <p className="font-semibold text-navy-900 mt-0.5">{project.currentMemberCount} / {project.teamSizeLimit} members</p>
          </div>
          <div>
            <span className="text-xs text-slate-500 flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Duration</span>
            <p className="font-semibold text-navy-900 mt-0.5">{project.expectedDuration}</p>
          </div>
          <div>
            <span className="text-xs text-slate-500 flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Weekly Effort</span>
            <p className="font-semibold text-navy-900 mt-0.5">{project.weeklyHoursExpected} hrs / week</p>
          </div>
          <div>
            <span className="text-xs text-slate-500 flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" /> Preferred Level</span>
            <p className="font-semibold text-navy-900 mt-0.5">{formatEnum(project.preferredExperienceLevel)}</p>
          </div>
        </div>

        {/* Apply CTA */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
          <Link to={`/users/${project.owner.id}`} className="flex items-center gap-3 hover:opacity-85">
            <Avatar name={project.owner.fullName} avatarUrl={project.owner.avatarUrl} size="md" />
            <div>
              <p className="text-sm font-semibold text-navy-900">Led by {project.owner.fullName}</p>
              <p className="text-xs text-slate-500">{project.owner.headline || formatEnum(project.owner.backgroundType)} · Published {formatDate(project.createdAt)}</p>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {!isAuthenticated && (
              <Link to="/login" className="pb-btn-primary">Sign in to Apply</Link>
            )}
            {project.myRequestStatus === 'PENDING' && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs font-semibold text-amber-800">
                <Clock className="h-4 w-4" /> Application Pending Review
              </span>
            )}
            {applySuccess && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Application submitted!
              </span>
            )}
            {canApply && (
              <button type="button" onClick={() => setShowApplyForm(!showApplyForm)} className="pb-btn-accent">
                <Send className="h-4 w-4" /> {showApplyForm ? 'Cancel Application' : 'Apply to Join Team'}
              </button>
            )}
            {isFull && !project.isMember && (
              <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-2 rounded-lg">
                Team is currently full ({project.currentMemberCount}/{project.teamSizeLimit})
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Application Form */}
      {showApplyForm && (
        <div className="pb-card p-6 border-brand-200 space-y-4">
          <h2 className="text-lg font-bold text-navy-950">Apply to Join &ldquo;{project.title}&rdquo;</h2>
          <p className="text-xs text-slate-600">
            Tell the project owner why you are a strong fit and how you want to contribute. Your transparent match score will also be shared.
          </p>
          {applyError && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">{applyError}</div>
          )}
          <form onSubmit={handleSubmit(onApply)} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">Relevant Skills</label>
                <input
                  className="pb-input"
                  placeholder="e.g. Python, Machine Learning, FastAPI"
                  {...register('relevantSkills', { required: 'Please list your relevant skills' })}
                />
                {errors.relevantSkills && <p className="text-xs text-rose-600 mt-1">{errors.relevantSkills.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">Proposed Role</label>
                <input
                  className="pb-input"
                  placeholder="e.g. ML Engineer"
                  {...register('proposedRole')}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Short Introduction</label>
              <textarea
                rows={2}
                className="pb-input"
                placeholder="Briefly introduce your background and experience..."
                {...register('introduction', { required: 'Introduction is required' })}
              />
              {errors.introduction && <p className="text-xs text-rose-600 mt-1">{errors.introduction.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Reason for Joining</label>
              <textarea
                rows={2}
                className="pb-input"
                placeholder="What excites you about this problem or domain?"
                {...register('reasonForJoining', { required: 'Reason for joining is required' })}
              />
              {errors.reasonForJoining && <p className="text-xs text-rose-600 mt-1">{errors.reasonForJoining.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Proposed Contribution</label>
              <textarea
                rows={2}
                className="pb-input"
                placeholder="Which milestones, features, or deliverables would you help own?"
                {...register('proposedContribution', { required: 'Proposed contribution is required' })}
              />
              {errors.proposedContribution && <p className="text-xs text-rose-600 mt-1">{errors.proposedContribution.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Optional Message</label>
              <input className="pb-input" placeholder="Links to past work or scheduling notes..." {...register('message')} />
            </div>

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowApplyForm(false)} className="pb-btn-secondary">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="pb-btn-primary">
                <Send className="h-4 w-4" /> {isSubmitting ? 'Submitting...' : 'Submit Collaboration Request'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Match Explanation for Authenticated Users */}
      {project.matchExplanation && !project.isOwner && (
        <MatchBreakdownCard match={project.matchExplanation} />
      )}

      {/* Problem & Solution */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="pb-card p-6 space-y-2">
          <h2 className="text-base font-bold text-navy-950">Problem Statement</h2>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{project.problemStatement}</p>
        </div>
        <div className="pb-card p-6 space-y-2">
          <h2 className="text-base font-bold text-navy-950">Proposed Solution</h2>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{project.proposedSolution}</p>
        </div>
      </div>

      {/* Required Skills & Current Team */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="pb-card p-6 space-y-4">
          <h2 className="text-base font-bold text-navy-950">Required Skills & Domain Interests</h2>
          <div className="space-y-2">
            {project.requiredSkills.map((rs) => (
              <div key={rs.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2 text-sm">
                <div>
                  <span className="font-semibold text-navy-900">{rs.skillName}</span>
                  <span className="ml-2 text-xs text-slate-500">{rs.skillCategory}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-600">{formatEnum(rs.minimumExperience)}</span>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                    rs.priority === 'REQUIRED' ? 'bg-navy-50 text-navy-800' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {formatEnum(rs.priority)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {project.interests.length > 0 && (
            <div className="pt-2">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Interests / Topics</p>
              <div className="flex flex-wrap gap-1.5">
                {project.interests.map((tag) => (
                  <span key={tag} className="rounded-full bg-brand-50 text-brand-700 border border-brand-200 px-2.5 py-0.5 text-xs font-medium">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="pb-card p-6 space-y-4">
          <h2 className="text-base font-bold text-navy-950">
            Current Team ({project.members.length} / {project.teamSizeLimit})
          </h2>
          <div className="space-y-3">
            {project.members.map((m) => (
              <Link
                key={m.id}
                to={`/users/${m.userId}`}
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:border-brand-300 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={m.fullName} avatarUrl={m.avatarUrl} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-navy-900 truncate">{m.fullName}</p>
                    <p className="text-xs text-slate-500 truncate">{m.projectRole}</p>
                  </div>
                </div>
                <span className="text-xs font-medium text-slate-500 shrink-0">{formatEnum(m.experienceLevel)}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
