import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Award, Plus, Trash2, Edit3 } from 'lucide-react'
import { api, ApiError } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import type { ExperienceLevel, Skill, UserSkill } from '../types/api'
import { EXPERIENCE_LEVELS, formatEnum } from '../lib/formatters'

export function SkillsPage() {
  const { refreshUser } = useAuth()
  const queryClient = useQueryClient()

  const [skillName, setSkillName] = useState('')
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('INTERMEDIATE')
  const [description, setDescription] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const [editingSkillId, setEditingSkillId] = useState<number | null>(null)
  const [editLevel, setEditLevel] = useState<ExperienceLevel>('INTERMEDIATE')
  const [editDesc, setEditDesc] = useState('')

  const { data: catalog = [] } = useQuery({
    queryKey: ['skills-catalog'],
    queryFn: () => api.get<Skill[]>('/skills'),
  })

  const { data: mySkills = [], isLoading } = useQuery({
    queryKey: ['my-skills'],
    queryFn: () => api.get<UserSkill[]>('/users/me/skills'),
  })

  const addMutation = useMutation({
    mutationFn: () =>
      api.post<UserSkill>('/users/me/skills', {
        skillName: skillName.trim(),
        experienceLevel,
        description: description.trim() || undefined,
      }),
    onSuccess: async () => {
      setSkillName('')
      setDescription('')
      setErrorMsg(null)
      await refreshUser()
      queryClient.invalidateQueries({ queryKey: ['my-skills'] })
      queryClient.invalidateQueries({ queryKey: ['recommended-projects'] })
    },
    onError: (err) => {
      setErrorMsg(err instanceof ApiError ? err.message : 'Unable to add skill')
    },
  })

  const updateMutation = useMutation({
    mutationFn: (skillId: number) =>
      api.put<UserSkill>(`/users/me/skills/${skillId}`, {
        skillId,
        experienceLevel: editLevel,
        description: editDesc.trim() || undefined,
      }),
    onSuccess: async () => {
      setEditingSkillId(null)
      await refreshUser()
      queryClient.invalidateQueries({ queryKey: ['my-skills'] })
      queryClient.invalidateQueries({ queryKey: ['recommended-projects'] })
    },
  })

  const removeMutation = useMutation({
    mutationFn: (skillId: number) => api.delete(`/users/me/skills/${skillId}`),
    onSuccess: async () => {
      await refreshUser()
      queryClient.invalidateQueries({ queryKey: ['my-skills'] })
      queryClient.invalidateQueries({ queryKey: ['recommended-projects'] })
    },
  })

  const quickPickSkills = catalog.filter(
    (s) => !mySkills.some((us) => us.skillId === s.id)
  )

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950 flex items-center gap-2">
          <Award className="h-6 w-6 text-brand-600" /> Skill Management
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Add your technical, design, research, and business skills. Duplicate skills are prevented automatically.
        </p>
      </div>

      {/* Add Skill Form */}
      <div className="pb-card p-6 space-y-4">
        <h2 className="text-base font-bold text-navy-950">Add a Skill</h2>
        {errorMsg && (
          <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">{errorMsg}</div>
        )}

        <div className="grid sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5">
            <label htmlFor="skill-name" className="block text-xs font-medium text-navy-900 mb-1">Skill Name</label>
            <input
              id="skill-name"
              list="skills-catalog-datalist"
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              placeholder="e.g. Java, Python, React, UI/UX..."
              className="pb-input"
            />
            <datalist id="skills-catalog-datalist">
              {catalog.map((s) => <option key={s.id} value={s.name} />)}
            </datalist>
          </div>
          <div className="sm:col-span-4">
            <label htmlFor="skill-level" className="block text-xs font-medium text-navy-900 mb-1">Experience Level</label>
            <select
              id="skill-level"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
              className="pb-input"
            >
              {EXPERIENCE_LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </div>
          <div className="sm:col-span-3 flex items-end">
            <button
              type="button"
              disabled={!skillName.trim() || addMutation.isPending}
              onClick={() => addMutation.mutate()}
              className="pb-btn-primary w-full"
            >
              <Plus className="h-4 w-4" /> Add Skill
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="skill-desc" className="block text-xs font-medium text-navy-900 mb-1">Optional Description</label>
          <input
            id="skill-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Briefly mention coursework, projects, or tools used with this skill..."
            className="pb-input"
          />
        </div>

        {quickPickSkills.length > 0 && (
          <div className="pt-2 space-y-2">
            <p className="text-xs font-semibold text-slate-500">Quick Pick from Catalog:</p>
            <div className="flex flex-wrap gap-1.5">
              {quickPickSkills.slice(0, 12).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSkillName(s.name)}
                  className="rounded-md border border-slate-200 bg-slate-50 hover:border-brand-300 hover:bg-brand-50 px-2.5 py-1 text-xs font-medium text-navy-800 transition"
                >
                  + {s.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* My Skills List */}
      <div className="pb-card p-6 space-y-4">
        <h2 className="text-base font-bold text-navy-950">Your Skills ({mySkills.length})</h2>
        {isLoading ? (
          <div className="h-32 bg-slate-200 rounded-lg animate-pulse" />
        ) : mySkills.length === 0 ? (
          <p className="text-sm text-slate-500">You have not added any skills yet.</p>
        ) : (
          <div className="space-y-3">
            {mySkills.map((us) => {
              const isEditing = editingSkillId === us.skillId
              return (
                <div key={us.id} className="rounded-lg border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1 flex-1 min-w-[220px]">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-navy-950">{us.skillName}</span>
                      <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">{us.skillCategory}</span>
                      <span className="text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200 px-2 py-0.5 rounded">
                        {formatEnum(us.experienceLevel)}
                      </span>
                    </div>
                    {isEditing ? (
                      <div className="grid sm:grid-cols-2 gap-2 pt-2">
                        <select
                          value={editLevel}
                          onChange={(e) => setEditLevel(e.target.value as ExperienceLevel)}
                          className="pb-input py-1.5 text-xs"
                        >
                          {EXPERIENCE_LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                        </select>
                        <input
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          placeholder="Skill description"
                          className="pb-input py-1.5 text-xs"
                        />
                      </div>
                    ) : (
                      us.description && <p className="text-xs text-slate-600">{us.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isEditing ? (
                      <>
                        <button type="button" onClick={() => setEditingSkillId(null)} className="pb-btn-secondary py-1.5 px-3 text-xs">Cancel</button>
                        <button type="button" onClick={() => updateMutation.mutate(us.skillId)} className="pb-btn-primary py-1.5 px-3 text-xs">Save</button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSkillId(us.skillId)
                            setEditLevel(us.experienceLevel)
                            setEditDesc(us.description ?? '')
                          }}
                          className="p-2 text-slate-400 hover:text-navy-900 rounded-lg hover:bg-slate-100"
                          aria-label={`Edit ${us.skillName}`}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeMutation.mutate(us.skillId)}
                          className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                          aria-label={`Delete ${us.skillName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
