import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Save } from 'lucide-react'
import { api, ApiError } from '../lib/api'
import type {
  CollaborationType,
  ExperienceLevel,
  PreferredExperienceLevel,
  ProjectCategory,
  ProjectDetail,
  ProjectStage,
  ProjectStatus,
  Skill,
  SkillPriority,
} from '../types/api'
import {
  COLLABORATION_TYPES,
  EXPERIENCE_LEVELS,
  PREFERRED_EXPERIENCE_LEVELS,
  PROJECT_CATEGORIES,
  PROJECT_STAGES,
  PROJECT_STATUSES,
} from '../lib/formatters'

interface ProjectFormValues {
  title: string
  description: string
  problemStatement: string
  proposedSolution: string
  category: ProjectCategory
  preferredExperienceLevel: PreferredExperienceLevel
  teamSizeLimit: number
  expectedDuration: string
  stage: ProjectStage
  collaborationType: CollaborationType
  weeklyHoursExpected: number
  status: ProjectStatus
}

interface ReqSkillDraft {
  skillName: string
  minimumExperience: ExperienceLevel
  priority: SkillPriority
}

export function CreateProjectPage() {
  const { id } = useParams<{ id: string }>()
  const isEditing = !!id
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: catalog = [] } = useQuery({
    queryKey: ['skills-catalog'],
    queryFn: () => api.get<Skill[]>('/skills'),
  })

  const { data: existingProject } = useQuery({
    queryKey: ['project-detail', id],
    queryFn: () => api.get<ProjectDetail>(`/projects/${id}`),
    enabled: isEditing,
  })

  const [requiredSkills, setRequiredSkills] = useState<ReqSkillDraft[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [skillLevel, setSkillLevel] = useState<ExperienceLevel>('INTERMEDIATE')
  const [skillPriority, setSkillPriority] = useState<SkillPriority>('REQUIRED')

  const [interests, setInterests] = useState<string[]>([])
  const [interestInput, setInterestInput] = useState('')
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    defaultValues: {
      category: 'WEB_DEVELOPMENT',
      preferredExperienceLevel: 'INTERMEDIATE',
      teamSizeLimit: 4,
      expectedDuration: '10 weeks',
      stage: 'IDEA',
      collaborationType: 'REMOTE',
      weeklyHoursExpected: 10,
      status: 'OPEN',
    },
  })

  useEffect(() => {
    if (existingProject) {
      reset({
        title: existingProject.title,
        description: existingProject.description,
        problemStatement: existingProject.problemStatement,
        proposedSolution: existingProject.proposedSolution,
        category: existingProject.category,
        preferredExperienceLevel: existingProject.preferredExperienceLevel,
        teamSizeLimit: existingProject.teamSizeLimit,
        expectedDuration: existingProject.expectedDuration,
        stage: existingProject.stage,
        collaborationType: existingProject.collaborationType,
        weeklyHoursExpected: existingProject.weeklyHoursExpected,
        status: existingProject.status,
      })
      setRequiredSkills(
        existingProject.requiredSkills.map((rs) => ({
          skillName: rs.skillName,
          minimumExperience: rs.minimumExperience,
          priority: rs.priority,
        }))
      )
      setInterests(existingProject.interests)
    }
  }, [existingProject, reset])

  const addRequiredSkill = () => {
    const trimmed = skillInput.trim()
    if (!trimmed) return
    if (requiredSkills.some((s) => s.skillName.toLowerCase() === trimmed.toLowerCase())) {
      return
    }
    setRequiredSkills((prev) => [
      ...prev,
      { skillName: trimmed, minimumExperience: skillLevel, priority: skillPriority },
    ])
    setSkillInput('')
  }

  const addInterest = () => {
    const trimmed = interestInput.trim()
    if (!trimmed) return
    if (interests.some((i) => i.toLowerCase() === trimmed.toLowerCase())) return
    setInterests((prev) => [...prev, trimmed])
    setInterestInput('')
  }

  const onSubmit = async (values: ProjectFormValues) => {
    setServerError(null)
    const payload = {
      ...values,
      teamSizeLimit: Number(values.teamSizeLimit),
      weeklyHoursExpected: Number(values.weeklyHoursExpected),
      requiredSkills,
      interests,
    }
    try {
      const saved = isEditing
        ? await api.put<ProjectDetail>(`/projects/${id}`, payload)
        : await api.post<ProjectDetail>('/projects', payload)
      queryClient.invalidateQueries({ queryKey: ['projects-discover'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      navigate(`/projects/${saved.id}`)
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Unable to save project')
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">{isEditing ? 'Edit Project' : 'Publish a New Project'}</h1>
        <p className="text-sm text-slate-600 mt-1">
          Define your idea, problem statement, and skill needs so compatible collaborators can discover and apply.
        </p>
      </div>

      {serverError && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">{serverError}</div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="pb-card p-6 space-y-4">
          <h2 className="text-base font-bold text-navy-950">Project Overview</h2>

          <div>
            <label htmlFor="proj-title" className="block text-sm font-medium text-navy-900 mb-1">Project Title</label>
            <input
              id="proj-title"
              className="pb-input"
              placeholder="e.g. AI-Powered Personal Finance Application"
              {...register('title', { required: 'Title is required', minLength: { value: 3, message: 'At least 3 characters' } })}
            />
            {errors.title && <p className="text-xs text-rose-600 mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <label htmlFor="proj-desc" className="block text-sm font-medium text-navy-900 mb-1">Summary & Description</label>
            <textarea
              id="proj-desc"
              rows={3}
              className="pb-input"
              placeholder="Describe what you are building and who it helps..."
              {...register('description', { required: 'Description is required', minLength: { value: 10, message: 'At least 10 characters' } })}
            />
            {errors.description && <p className="text-xs text-rose-600 mt-1">{errors.description.message}</p>}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="proj-problem" className="block text-sm font-medium text-navy-900 mb-1">Problem Statement</label>
              <textarea
                id="proj-problem"
                rows={3}
                className="pb-input"
                placeholder="What real problem does this solve?"
                {...register('problemStatement', { required: 'Problem statement is required', minLength: { value: 10, message: 'At least 10 characters' } })}
              />
              {errors.problemStatement && <p className="text-xs text-rose-600 mt-1">{errors.problemStatement.message}</p>}
            </div>

            <div>
              <label htmlFor="proj-solution" className="block text-sm font-medium text-navy-900 mb-1">Proposed Solution</label>
              <textarea
                id="proj-solution"
                rows={3}
                className="pb-input"
                placeholder="How will your team build and validate the solution?"
                {...register('proposedSolution', { required: 'Proposed solution is required', minLength: { value: 10, message: 'At least 10 characters' } })}
              />
              {errors.proposedSolution && <p className="text-xs text-rose-600 mt-1">{errors.proposedSolution.message}</p>}
            </div>
          </div>
        </div>

        <div className="pb-card p-6 space-y-4">
          <h2 className="text-base font-bold text-navy-950">Team & Collaboration Setup</h2>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Category</label>
              <select className="pb-input" {...register('category')}>
                {PROJECT_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Current Stage</label>
              <select className="pb-input" {...register('stage')}>
                {PROJECT_STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Project Status</label>
              <select className="pb-input" {...register('status')}>
                {PROJECT_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Preferred Experience</label>
              <select className="pb-input" {...register('preferredExperienceLevel')}>
                {PREFERRED_EXPERIENCE_LEVELS.map((e) => <option key={e.value} value={e.value}>{e.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Collaboration Type</label>
              <select className="pb-input" {...register('collaborationType')}>
                {COLLABORATION_TYPES.map((ct) => <option key={ct.value} value={ct.value}>{ct.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Team Size Limit</label>
              <input
                type="number"
                min={2}
                max={25}
                className="pb-input"
                {...register('teamSizeLimit', { required: true, min: 2, max: 25 })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-navy-900 mb-1">Weekly Hours Expected</label>
              <input
                type="number"
                min={1}
                max={60}
                className="pb-input"
                {...register('weeklyHoursExpected', { required: true, min: 1, max: 60 })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-navy-900 mb-1">Expected Duration</label>
            <input
              className="pb-input sm:max-w-xs"
              placeholder="e.g. 12 weeks, 3 months, Ongoing"
              {...register('expectedDuration', { required: 'Expected duration is required' })}
            />
          </div>
        </div>

        {/* Required Skills */}
        <div className="pb-card p-6 space-y-4">
          <h2 className="text-base font-bold text-navy-950">Required Skills</h2>
          <div className="grid sm:grid-cols-12 gap-3">
            <div className="sm:col-span-5">
              <input
                list="catalog-skills-list"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Type or select a skill (e.g. Java, React, UI/UX)"
                className="pb-input"
              />
              <datalist id="catalog-skills-list">
                {catalog.map((s) => <option key={s.id} value={s.name} />)}
              </datalist>
            </div>
            <div className="sm:col-span-3">
              <select value={skillLevel} onChange={(e) => setSkillLevel(e.target.value as ExperienceLevel)} className="pb-input">
                {EXPERIENCE_LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <select value={skillPriority} onChange={(e) => setSkillPriority(e.target.value as SkillPriority)} className="pb-input">
                <option value="REQUIRED">Required</option>
                <option value="NICE_TO_HAVE">Nice to Have</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button type="button" onClick={addRequiredSkill} className="pb-btn-secondary w-full">
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
          </div>

          {requiredSkills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {requiredSkills.map((rs, idx) => (
                <span key={rs.skillName} className="inline-flex items-center gap-2 rounded-lg bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-medium text-navy-900">
                  <span>{rs.skillName} · {rs.minimumExperience} ({rs.priority === 'REQUIRED' ? 'Required' : 'Nice to Have'})</span>
                  <button
                    type="button"
                    onClick={() => setRequiredSkills((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-rose-600"
                    aria-label={`Remove ${rs.skillName}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Interests */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <label className="block text-sm font-medium text-navy-900">Topic & Interest Tags (for matching)</label>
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
                placeholder="e.g. FinTech, Healthcare, Climate Tech"
                className="pb-input max-w-md"
              />
              <button type="button" onClick={addInterest} className="pb-btn-secondary">Add Tag</button>
            </div>
            {interests.length > 0 && (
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
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate(-1)} className="pb-btn-secondary">Cancel</button>
          <button type="submit" disabled={isSubmitting} className="pb-btn-primary">
            <Save className="h-4 w-4" />
            {isSubmitting ? 'Saving...' : isEditing ? 'Update Project' : 'Publish Project'}
          </button>
        </div>
      </form>
    </div>
  )
}
