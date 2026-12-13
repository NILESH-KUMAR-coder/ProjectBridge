import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Save, Settings as SettingsIcon, Sliders } from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import type { AvailabilityStatus, UserProfile } from '../types/api'
import { AVAILABILITY_STATUSES } from '../lib/formatters'

export function SettingsPage() {
  const { user, setUser } = useAuth()
  const queryClient = useQueryClient()

  const [availabilityStatus, setAvailabilityStatus] = useState<AvailabilityStatus>(user?.availabilityStatus ?? 'AVAILABLE')
  const [weeklyHours, setWeeklyHours] = useState<number>(user?.weeklyAvailabilityHours ?? 10)
  const [weights, setWeights] = useState({
    skillWeight: user?.matchingWeights.skillWeight ?? 0.50,
    interestWeight: user?.matchingWeights.interestWeight ?? 0.20,
    experienceWeight: user?.matchingWeights.experienceWeight ?? 0.20,
    availabilityWeight: user?.matchingWeights.availabilityWeight ?? 0.10,
  })
  const [savedBanner, setSavedBanner] = useState(false)

  useEffect(() => {
    if (user) {
      setAvailabilityStatus(user.availabilityStatus)
      setWeeklyHours(user.weeklyAvailabilityHours)
      setWeights(user.matchingWeights)
    }
  }, [user])

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!user) return null
      return api.put<UserProfile>('/users/me', {
        fullName: user.fullName,
        headline: user.headline,
        bio: user.bio,
        backgroundType: user.backgroundType,
        educationOrBackground: user.educationOrBackground,
        location: user.location,
        availabilityStatus,
        experienceLevel: user.experienceLevel,
        weeklyAvailabilityHours: Number(weeklyHours),
        preferredCollaborationRole: user.preferredCollaborationRole,
        preferredCategories: user.preferredCategories,
        interests: user.interests,
        githubUrl: user.githubUrl,
        linkedinUrl: user.linkedinUrl,
        portfolioUrl: user.portfolioUrl,
        matchingWeights: weights,
      })
    },
    onSuccess: (updated) => {
      if (updated) setUser(updated)
      setSavedBanner(true)
      queryClient.invalidateQueries({ queryKey: ['recommended-projects'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      setTimeout(() => setSavedBanner(false), 3000)
    },
  })

  const sum = weights.skillWeight + weights.interestWeight + weights.experienceWeight + weights.availabilityWeight || 1
  const normPct = (val: number) => Math.round((val / sum) * 100)

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950 flex items-center gap-2">
          <SettingsIcon className="h-6 w-6 text-brand-600" /> Settings
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Configure your collaboration availability and customize your matching algorithm weights.
        </p>
      </div>

      {savedBanner && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          Settings saved and recommendations updated.
        </div>
      )}

      <div className="pb-card p-6 space-y-4">
        <h2 className="text-base font-bold text-navy-950">Account & Availability</h2>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Account Email</label>
            <input disabled value={user?.email ?? ''} className="pb-input bg-slate-100 text-slate-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-navy-900 mb-1">Availability Status</label>
            <select
              value={availabilityStatus}
              onChange={(e) => setAvailabilityStatus(e.target.value as AvailabilityStatus)}
              className="pb-input"
            >
              {AVAILABILITY_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-navy-900 mb-1">Weekly Availability (Hours)</label>
            <input
              type="number"
              min={1}
              max={80}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(Number(e.target.value))}
              className="pb-input"
            />
          </div>
        </div>
      </div>

      <div className="pb-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
            <Sliders className="h-4 w-4 text-brand-600" /> Matching Algorithm Weights
          </h2>
          <button
            type="button"
            onClick={() =>
              setWeights({ skillWeight: 0.50, interestWeight: 0.20, experienceWeight: 0.20, availabilityWeight: 0.10 })
            }
            className="text-xs font-semibold text-brand-600 hover:underline"
          >
            Restore Initial Design Defaults (50 / 20 / 20 / 10)
          </button>
        </div>
        <p className="text-xs text-slate-600">
          Weights are automatically normalized to 100% when saved. Initial defaults (50% Skill, 20% Interest, 20% Experience, 10% Availability) are design starting points and can be tuned to your priorities.
        </p>

        <div className="space-y-4 pt-2 text-sm">
          {[
            { key: 'skillWeight', label: 'Skill Compatibility' },
            { key: 'interestWeight', label: 'Interest Compatibility' },
            { key: 'experienceWeight', label: 'Experience Compatibility' },
            { key: 'availabilityWeight', label: 'Availability Compatibility' },
          ].map((item) => {
            const val = weights[item.key as keyof typeof weights]
            return (
              <div key={item.key}>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-navy-900">{item.label}</span>
                  <span className="text-brand-600">{normPct(val)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(val * 100)}
                  onChange={(e) => setWeights((prev) => ({ ...prev, [item.key]: Number(e.target.value) / 100 }))}
                  className="w-full accent-brand-600"
                />
              </div>
            )
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => saveMutation.mutate()}
          disabled={saveMutation.isPending}
          className="pb-btn-primary"
        >
          <Save className="h-4 w-4" />
          {saveMutation.isPending ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  )
}
