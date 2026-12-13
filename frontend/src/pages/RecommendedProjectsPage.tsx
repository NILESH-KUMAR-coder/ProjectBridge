import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Sliders, Sparkles, ArrowRight } from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import type { ProjectCard } from '../types/api'
import { MatchBreakdownCard } from '../components/MatchBreakdownCard'
import { Avatar } from '../components/Avatar'
import { formatEnum, statusBadgeClass } from '../lib/formatters'

export function RecommendedProjectsPage() {
  const { user, setUser } = useAuth()
  const queryClient = useQueryClient()

  const [weights, setWeights] = useState({
    skillWeight: user?.matchingWeights.skillWeight ?? 0.50,
    interestWeight: user?.matchingWeights.interestWeight ?? 0.20,
    experienceWeight: user?.matchingWeights.experienceWeight ?? 0.20,
    availabilityWeight: user?.matchingWeights.availabilityWeight ?? 0.10,
  })
  const [savedMessage, setSavedMessage] = useState<string | null>(null)

  useEffect(() => {
    if (user?.matchingWeights) {
      setWeights(user.matchingWeights)
    }
  }, [user])

  const { data: recommended = [], isLoading } = useQuery({
    queryKey: ['recommended-projects'],
    queryFn: () => api.get<ProjectCard[]>('/projects/recommended'),
  })

  const updateWeightsMutation = useMutation({
    mutationFn: async () => {
      if (!user) return null
      return api.put('/users/me', {
        fullName: user.fullName,
        headline: user.headline,
        bio: user.bio,
        backgroundType: user.backgroundType,
        educationOrBackground: user.educationOrBackground,
        location: user.location,
        availabilityStatus: user.availabilityStatus,
        experienceLevel: user.experienceLevel,
        weeklyAvailabilityHours: user.weeklyAvailabilityHours,
        preferredCollaborationRole: user.preferredCollaborationRole,
        preferredCategories: user.preferredCategories,
        interests: user.interests,
        githubUrl: user.githubUrl,
        linkedinUrl: user.linkedinUrl,
        portfolioUrl: user.portfolioUrl,
        matchingWeights: weights,
      })
    },
    onSuccess: (updatedProfile: any) => {
      if (updatedProfile) {
        setUser(updatedProfile)
      }
      setSavedMessage('Preferences updated and recommendations recalculated.')
      queryClient.invalidateQueries({ queryKey: ['recommended-projects'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      setTimeout(() => setSavedMessage(null), 3500)
    },
  })

  const totalRaw = weights.skillWeight + weights.interestWeight + weights.experienceWeight + weights.availabilityWeight || 1
  const pct = (w: number) => Math.round((w / totalRaw) * 100)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950 flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-brand-600" /> Recommended Projects
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Transparent weighted recommendations computed from your skills, interests, experience level, and availability.
        </p>
      </div>

      {/* Interactive Matching Weight Preferences */}
      <div className="pb-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-brand-600" />
            <h2 className="text-sm font-bold text-navy-900">Customize Your Matching Weights</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setWeights({ skillWeight: 0.50, interestWeight: 0.20, experienceWeight: 0.20, availabilityWeight: 0.10 })
              }
              className="text-xs font-medium text-slate-500 hover:text-navy-900"
            >
              Reset Defaults (50/20/20/10)
            </button>
            <button
              type="button"
              onClick={() => updateWeightsMutation.mutate()}
              disabled={updateWeightsMutation.isPending}
              className="pb-btn-primary py-1.5 px-3 text-xs"
            >
              {updateWeightsMutation.isPending ? 'Updating...' : 'Apply & Recalculate'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <div className="flex justify-between mb-1 font-medium">
              <span>Skill Compatibility</span>
              <span className="text-brand-600 font-bold">{pct(weights.skillWeight)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={Math.round(weights.skillWeight * 100)}
              onChange={(e) => setWeights((w) => ({ ...w, skillWeight: Number(e.target.value) / 100 }))}
              className="w-full accent-brand-600"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1 font-medium">
              <span>Interest Alignment</span>
              <span className="text-indigo-600 font-bold">{pct(weights.interestWeight)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={Math.round(weights.interestWeight * 100)}
              onChange={(e) => setWeights((w) => ({ ...w, interestWeight: Number(e.target.value) / 100 }))}
              className="w-full accent-indigo-600"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1 font-medium">
              <span>Experience Fit</span>
              <span className="text-navy-900 font-bold">{pct(weights.experienceWeight)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={Math.round(weights.experienceWeight * 100)}
              onChange={(e) => setWeights((w) => ({ ...w, experienceWeight: Number(e.target.value) / 100 }))}
              className="w-full accent-navy-900"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1 font-medium">
              <span>Availability Fit</span>
              <span className="text-teal-700 font-bold">{pct(weights.availabilityWeight)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={Math.round(weights.availabilityWeight * 100)}
              onChange={(e) => setWeights((w) => ({ ...w, availabilityWeight: Number(e.target.value) / 100 }))}
              className="w-full accent-teal-600"
            />
          </div>
        </div>

        {savedMessage && (
          <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
            {savedMessage}
          </p>
        )}
      </div>

      {/* Recommendations List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => <div key={i} className="h-64 bg-slate-200 rounded-xl animate-pulse" />)}
        </div>
      ) : recommended.length === 0 ? (
        <div className="pb-card p-10 text-center space-y-2">
          <p className="font-semibold text-navy-900">No open candidate projects found</p>
          <p className="text-sm text-slate-500">You may already be a member of all currently open projects.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {recommended.map((project) => (
            <div key={project.id} className="pb-card p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-navy-50 text-navy-800 px-2.5 py-0.5 text-xs font-semibold">
                      {formatEnum(project.category)}
                    </span>
                    <span className={`rounded-md border px-2 py-0.5 text-xs font-medium ${statusBadgeClass(project.status)}`}>
                      {formatEnum(project.status)}
                    </span>
                    <span className="text-xs text-slate-500">
                      {project.currentMemberCount}/{project.teamSizeLimit} members · {project.weeklyHoursExpected} hrs/wk
                    </span>
                  </div>
                  <Link to={`/projects/${project.id}`} className="text-xl font-bold text-navy-950 hover:text-brand-600 inline-flex items-center gap-1.5">
                    {project.title}
                  </Link>
                  <p className="text-sm text-slate-600">{project.description}</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Avatar name={project.owner.fullName} avatarUrl={project.owner.avatarUrl} size="sm" />
                    <span className="text-xs font-medium text-slate-700">{project.owner.fullName}</span>
                  </div>
                  <Link to={`/projects/${project.id}`} className="pb-btn-primary py-2 px-3.5 text-xs">
                    Inspect & Apply <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {project.matchExplanation && <MatchBreakdownCard match={project.matchExplanation} />}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
