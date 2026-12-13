import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Award, Camera, ExternalLink, MapPin, Save, Send, Sparkles } from 'lucide-react'
import { api, ApiError } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import type {
  AvailabilityStatus,
  BackgroundType,
  ExperienceLevel,
  ProjectCard,
  ProjectCategory,
  UserProfile,
} from '../types/api'
import {
  AVAILABILITY_STATUSES,
  BACKGROUND_TYPES,
  EXPERIENCE_LEVELS,
  PROJECT_CATEGORIES,
  formatEnum,
  statusBadgeClass,
} from '../lib/formatters'
import { Avatar } from '../components/Avatar'

interface ProfileFormValues {
  fullName: string
  headline: string
  bio: string
  backgroundType: BackgroundType
  educationOrBackground: string
  location: string
  availabilityStatus: AvailabilityStatus
  experienceLevel: ExperienceLevel
  weeklyAvailabilityHours: number
  preferredCollaborationRole: string
  githubUrl: string
  linkedinUrl: string
  portfolioUrl: string
}

export function ProfilePage() {
  const { id } = useParams<{ id: string }>()
  const { user: currentUser, setUser } = useAuth()
  const queryClient = useQueryClient()

  const isViewingOwn = !id || Number(id) === currentUser?.id

  const { data: profile, isLoading } = useQuery({
    queryKey: ['user-profile', id || 'me'],
    queryFn: () => api.get<UserProfile>(isViewingOwn ? '/users/me' : `/users/${id}`),
  })

  const [selectedCategories, setSelectedCategories] = useState<ProjectCategory[]>([])
  const [interests, setInterests] = useState<string[]>([])
  const [interestInput, setInterestInput] = useState('')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [inviteProjectId, setInviteProjectId] = useState<string>('')
  const [inviteRole, setInviteRole] = useState('')
  const [inviteMessage, setInviteMessage] = useState('')
  const [inviteFeedback, setInviteFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const { data: myOwnedProjects = [] } = useQuery({
    queryKey: ['my-projects'],
    queryFn: () => api.get<ProjectCard[]>('/projects/mine'),
    enabled: !isViewingOwn && !!currentUser,
  })

  const inviteMutation = useMutation({
    mutationFn: () =>
      api.post(`/projects/${inviteProjectId}/invitations`, {
        userId: Number(id),
        proposedRole: inviteRole.trim() || undefined,
        message: inviteMessage.trim() || undefined,
      }),
    onSuccess: () => {
      setInviteFeedback({ type: 'ok', text: 'Collaboration invitation sent!' })
      setInviteMessage('')
    },
    onError: (err) => {
      setInviteFeedback({
        type: 'err',
        text: err instanceof ApiError ? err.message : 'Unable to send invitation',
      })
    },
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>()

  useEffect(() => {
    if (profile) {
      reset({
        fullName: profile.fullName,
        headline: profile.headline ?? '',
        bio: profile.bio ?? '',
        backgroundType: profile.backgroundType,
        educationOrBackground: profile.educationOrBackground ?? '',
        location: profile.location ?? '',
        availabilityStatus: profile.availabilityStatus,
        experienceLevel: profile.experienceLevel,
        weeklyAvailabilityHours: profile.weeklyAvailabilityHours,
        preferredCollaborationRole: profile.preferredCollaborationRole ?? '',
        githubUrl: profile.githubUrl ?? '',
        linkedinUrl: profile.linkedinUrl ?? '',
        portfolioUrl: profile.portfolioUrl ?? '',
      })
      setSelectedCategories(profile.preferredCategories ?? [])
      setInterests(profile.interests ?? [])
    }
  }, [profile, reset])

  const toggleCategory = (cat: ProjectCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    )
  }

  const addInterest = () => {
    const trimmed = interestInput.trim()
    if (!trimmed) return
    if (interests.some((i) => i.toLowerCase() === trimmed.toLowerCase())) return
    setInterests((prev) => [...prev, trimmed])
    setInterestInput('')
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setErrorMessage(null)
    setStatusMessage(null)
    setUploadingAvatar(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const updated = await api.upload<UserProfile>('/users/me/avatar', formData)
      setUser(updated)
      queryClient.invalidateQueries({ queryKey: ['user-profile'] })
      setStatusMessage('Profile photo updated.')
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : 'Failed to upload image')
    } finally {
      setUploadingAvatar(false)
    }
  }

  const onSubmit = async (values: ProfileFormValues) => {
    setErrorMessage(null)
    setStatusMessage(null)
    try {
      const updated = await api.put<UserProfile>('/users/me', {
        ...values,
        weeklyAvailabilityHours: Number(values.weeklyAvailabilityHours),
        preferredCategories: selectedCategories,
        interests,
      })
      setUser(updated)
      queryClient.invalidateQueries({ queryKey: ['user-profile'] })
      queryClient.invalidateQueries({ queryKey: ['recommended-projects'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      setStatusMessage('Profile saved! Your project recommendations have been refreshed.')
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : 'Unable to update profile')
    }
  }

  if (isLoading || !profile) {
    return <div className="h-96 bg-slate-200 rounded-xl animate-pulse" />
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header Card */}
      <div className="pb-card p-6 sm:p-8 flex flex-wrap items-start justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="relative">
            <Avatar name={profile.fullName} avatarUrl={profile.avatarUrl} size="xl" />
            {isViewingOwn && (
              <label
                htmlFor="avatar-upload"
                title="Upload profile photo"
                className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-navy-900 hover:bg-brand-600 text-white flex items-center justify-center cursor-pointer shadow border-2 border-white transition"
              >
                <Camera className="h-4 w-4" />
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarUpload}
                  className="hidden"
                  disabled={uploadingAvatar}
                />
              </label>
            )}
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-navy-950">{profile.fullName}</h1>
              <span className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClass(profile.availabilityStatus)}`}>
                {formatEnum(profile.availabilityStatus)}
              </span>
            </div>
            {profile.headline && <p className="text-sm font-medium text-slate-700">{profile.headline}</p>}
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span>{formatEnum(profile.backgroundType)}</span>
              {profile.educationOrBackground && <span>· {profile.educationOrBackground}</span>}
              {profile.location && (
                <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {profile.location}</span>
              )}
              <span>· {profile.weeklyAvailabilityHours} hrs/wk</span>
            </div>
          </div>
        </div>

        {isViewingOwn && (
          <Link to="/skills" className="pb-btn-secondary py-2 px-3.5 text-xs">
            <Award className="h-4 w-4 text-brand-600" /> Manage Skills ({profile.skills.length})
          </Link>
        )}
      </div>

      {/* Public View Summary */}
      {!isViewingOwn && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="pb-card p-6 space-y-3">
              <h2 className="text-base font-bold text-navy-950">About & Background</h2>
              <p className="text-sm text-slate-700 leading-relaxed">{profile.bio || 'No bio added yet.'}</p>
              <div className="pt-2 space-y-1 text-xs text-slate-600">
                <p><strong>Experience Level:</strong> {formatEnum(profile.experienceLevel)}</p>
                <p><strong>Preferred Role:</strong> {profile.preferredCollaborationRole || 'Flexible'}</p>
                <p><strong>Preferred Categories:</strong> {profile.preferredCategories.map(formatEnum).join(', ') || 'All'}</p>
              </div>
              <div className="flex flex-wrap gap-3 pt-2 text-xs">
                {profile.githubUrl && (
                  <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline inline-flex items-center gap-1">
                    GitHub <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {profile.linkedinUrl && (
                  <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline inline-flex items-center gap-1">
                    LinkedIn <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {profile.portfolioUrl && (
                  <a href={profile.portfolioUrl} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline inline-flex items-center gap-1">
                    Portfolio <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            <div className="pb-card p-6 space-y-4">
              <h2 className="text-base font-bold text-navy-950">Skills & Interests</h2>
              <div className="space-y-2">
                {profile.skills.map((s) => (
                  <div key={s.id} className="rounded-lg border border-slate-200 px-3 py-2 text-xs">
                    <div className="flex justify-between font-semibold text-navy-900">
                      <span>{s.skillName}</span>
                      <span className="text-brand-600">{formatEnum(s.experienceLevel)}</span>
                    </div>
                    {s.description && <p className="text-slate-500 mt-1">{s.description}</p>}
                  </div>
                ))}
              </div>
              {profile.interests.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {profile.interests.map((tag) => (
                    <span key={tag} className="rounded-full bg-brand-50 text-brand-700 border border-brand-200 px-2.5 py-0.5 text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {myOwnedProjects.length > 0 && (
            <div className="pb-card p-6 space-y-3">
              <h2 className="text-base font-bold text-navy-950">Invite {profile.fullName} to Collaborate</h2>
              {inviteFeedback && (
                <div
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium border ${
                    inviteFeedback.type === 'ok'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {inviteFeedback.text}
                </div>
              )}
              <div className="grid sm:grid-cols-12 gap-3">
                <select
                  aria-label="Select project to invite to"
                  value={inviteProjectId}
                  onChange={(e) => setInviteProjectId(e.target.value)}
                  className="pb-input sm:col-span-5"
                >
                  <option value="">Select your project...</option>
                  {myOwnedProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.currentMemberCount}/{p.teamSizeLimit})
                    </option>
                  ))}
                </select>
                <input
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  placeholder="Proposed role (e.g. UI/UX Lead)"
                  className="pb-input sm:col-span-3"
                />
                <input
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  placeholder="Optional note..."
                  className="pb-input sm:col-span-2"
                />
                <button
                  type="button"
                  disabled={!inviteProjectId || inviteMutation.isPending}
                  onClick={() => inviteMutation.mutate()}
                  className="pb-btn-primary sm:col-span-2 text-xs"
                >
                  <Send className="h-3.5 w-3.5" /> Invite
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Own Profile Edit Form */}
      {isViewingOwn && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {statusMessage && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
              {statusMessage}
            </div>
          )}
          {errorMessage && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
              {errorMessage}
            </div>
          )}

          {/* Skills Preview Bar */}
          <div className="pb-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-navy-950 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-brand-600" /> Your Listed Skills
              </h2>
              <Link to="/skills" className="text-xs font-semibold text-brand-600 hover:underline">
                + Add or Edit Skills
              </Link>
            </div>
            {profile.skills.length === 0 ? (
              <p className="text-xs text-slate-500">No skills added yet. Add skills so the matching engine can recommend relevant teams.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((s) => (
                  <span key={s.id} className="rounded-lg bg-navy-50 text-navy-900 border border-navy-100 px-3 py-1 text-xs font-medium">
                    {s.skillName} · {formatEnum(s.experienceLevel)}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="pb-card p-6 space-y-4">
            <h2 className="text-base font-bold text-navy-950">Basic Information & Background</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">Full Name</label>
                <input className="pb-input" {...register('fullName', { required: 'Full name is required' })} />
                {errors.fullName && <p className="text-xs text-rose-600 mt-1">{errors.fullName.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">Headline</label>
                <input className="pb-input" placeholder="e.g. CS Student & Full-Stack Builder" {...register('headline')} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Bio</label>
              <textarea rows={3} className="pb-input" placeholder="Share what you love building and learning..." {...register('bio')} />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">Background Type</label>
                <select className="pb-input" {...register('backgroundType')}>
                  {BACKGROUND_TYPES.map((bt) => <option key={bt.value} value={bt.value}>{bt.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">Education / Background</label>
                <input className="pb-input" placeholder="University or Role" {...register('educationOrBackground')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">Location</label>
                <input className="pb-input" placeholder="City, Country / Remote" {...register('location')} />
              </div>
            </div>
          </div>

          <div className="pb-card p-6 space-y-4">
            <h2 className="text-base font-bold text-navy-950">Availability & Collaboration Preferences</h2>
            <div className="grid sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">Availability Status</label>
                <select className="pb-input" {...register('availabilityStatus')}>
                  {AVAILABILITY_STATUSES.map((st) => <option key={st.value} value={st.value}>{st.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">Overall Experience</label>
                <select className="pb-input" {...register('experienceLevel')}>
                  {EXPERIENCE_LEVELS.map((lv) => <option key={lv.value} value={lv.value}>{lv.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">Weekly Hours</label>
                <input
                  type="number"
                  min={1}
                  max={80}
                  className="pb-input"
                  {...register('weeklyAvailabilityHours', { required: true, min: 1, max: 80 })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">Preferred Role</label>
                <input className="pb-input" placeholder="e.g. Backend Engineer" {...register('preferredCollaborationRole')} />
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <label className="block text-sm font-medium text-navy-900">Preferred Project Categories</label>
              <div className="flex flex-wrap gap-2">
                {PROJECT_CATEGORIES.map((cat) => {
                  const active = selectedCategories.includes(cat.value)
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => toggleCategory(cat.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                        active
                          ? 'bg-navy-900 text-white border-navy-900'
                          : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {cat.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <label className="block text-sm font-medium text-navy-900">Areas of Interest</label>
              <div className="flex gap-2">
                <input
                  value={interestInput}
                  onChange={(e) => setInterestInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addInterest()
                    }
                  }}
                  placeholder="Add an interest (e.g. FinTech, AI, EdTech)"
                  className="pb-input max-w-sm"
                />
                <button type="button" onClick={addInterest} className="pb-btn-secondary">Add</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {interests.map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200 px-3 py-1 text-xs font-medium">
                    {tag}
                    <button
                      type="button"
                      onClick={() => setInterests((prev) => prev.filter((t) => t !== tag))}
                      className="hover:text-rose-600"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">GitHub URL</label>
                <input className="pb-input" placeholder="https://github.com/..." {...register('githubUrl')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">LinkedIn URL</label>
                <input className="pb-input" placeholder="https://linkedin.com/in/..." {...register('linkedinUrl')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-navy-900 mb-1">Portfolio URL</label>
                <input className="pb-input" placeholder="https://..." {...register('portfolioUrl')} />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={isSubmitting} className="pb-btn-primary">
              <Save className="h-4 w-4" />
              {isSubmitting ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
