import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Search, SlidersHorizontal, Bookmark } from 'lucide-react'
import { api } from '../lib/api'
import type { PageResponse, ProjectCard } from '../types/api'
import { COLLABORATION_TYPES, PROJECT_CATEGORIES, PROJECT_STAGES } from '../lib/formatters'
import { ProjectCardItem } from '../components/ProjectCardItem'
import { useAuth } from '../context/AuthContext'

export function ExploreProjectsPage() {
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [skill, setSkill] = useState('')
  const [stage, setStage] = useState('')
  const [collaborationType, setCollaborationType] = useState('')
  const [sort, setSort] = useState<'newest' | 'relevance'>('newest')
  const [page, setPage] = useState(0)
  const [showSavedOnly, setShowSavedOnly] = useState(false)

  const queryParams = new URLSearchParams()
  if (search.trim()) queryParams.set('search', search.trim())
  if (category) queryParams.set('category', category)
  if (skill.trim()) queryParams.set('skill', skill.trim())
  if (stage) queryParams.set('stage', stage)
  if (collaborationType) queryParams.set('collaborationType', collaborationType)
  queryParams.set('sort', sort)
  queryParams.set('page', String(page))
  queryParams.set('size', '9')

  const { data, isLoading } = useQuery({
    queryKey: ['projects-discover', queryParams.toString()],
    queryFn: () => api.get<PageResponse<ProjectCard>>(`/projects?${queryParams.toString()}`),
    enabled: !showSavedOnly,
  })

  const { data: savedProjects, isLoading: loadingSaved } = useQuery({
    queryKey: ['projects-saved'],
    queryFn: () => api.get<ProjectCard[]>('/projects/saved'),
    enabled: isAuthenticated && showSavedOnly,
  })

  const saveMutation = useMutation({
    mutationFn: async (project: ProjectCard) => {
      if (project.isSaved) {
        await api.delete(`/projects/${project.id}/save`)
      } else {
        await api.post(`/projects/${project.id}/save`)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects-discover'] })
      queryClient.invalidateQueries({ queryKey: ['projects-saved'] })
    },
  })

  const clearFilters = () => {
    setSearch('')
    setCategory('')
    setSkill('')
    setStage('')
    setCollaborationType('')
    setSort('newest')
    setPage(0)
    setShowSavedOnly(false)
  }

  const displayedProjects = showSavedOnly ? (savedProjects ?? []) : (data?.content ?? [])
  const loading = showSavedOnly ? loadingSaved : isLoading

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">Explore Projects</h1>
          <p className="text-sm text-slate-600 mt-1">
            Discover active ideas seeking collaborators across engineering, design, research, and impact.
          </p>
        </div>

        {isAuthenticated && (
          <button
            type="button"
            onClick={() => setShowSavedOnly(!showSavedOnly)}
            className={showSavedOnly ? 'pb-btn-primary' : 'pb-btn-secondary'}
          >
            <Bookmark className="h-4 w-4" />
            {showSavedOnly ? 'Showing Saved Projects' : 'Saved Favourites'}
          </button>
        )}
      </div>

      {/* Filters */}
      {!showSavedOnly && (
        <div className="pb-card p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(0) }}
                placeholder="Search by title, problem, or keywords..."
                className="pb-input pl-9"
              />
            </div>

            <div className="md:col-span-3">
              <input
                type="text"
                value={skill}
                onChange={(e) => { setSkill(e.target.value); setPage(0) }}
                placeholder="Filter by required skill (e.g. React)"
                className="pb-input"
              />
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Category filter"
                value={category}
                onChange={(e) => { setCategory(e.target.value); setPage(0) }}
                className="pb-input"
              >
                <option value="">All Categories</option>
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Sort projects"
                value={sort}
                onChange={(e) => { setSort(e.target.value as 'newest' | 'relevance'); setPage(0) }}
                className="pb-input"
              >
                <option value="newest">Sort: Newest</option>
                <option value="relevance" disabled={!isAuthenticated}>
                  {isAuthenticated ? 'Sort: Relevance' : 'Relevance (Sign in)'}
                </option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <SlidersHorizontal className="h-3.5 w-3.5" /> More filters:
            </span>
            <select
              aria-label="Stage filter"
              value={stage}
              onChange={(e) => { setStage(e.target.value); setPage(0) }}
              className="pb-input w-auto py-1.5 text-xs"
            >
              <option value="">All Stages</option>
              {PROJECT_STAGES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>

            <select
              aria-label="Collaboration type filter"
              value={collaborationType}
              onChange={(e) => { setCollaborationType(e.target.value); setPage(0) }}
              className="pb-input w-auto py-1.5 text-xs"
            >
              <option value="">All Collaboration Types</option>
              {COLLABORATION_TYPES.map((ct) => (
                <option key={ct.value} value={ct.value}>{ct.label}</option>
              ))}
            </select>

            {(search || category || skill || stage || collaborationType || sort !== 'newest') && (
              <button type="button" onClick={clearFilters} className="text-xs font-semibold text-brand-600 hover:underline">
                Reset Filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => <div key={i} className="h-56 bg-slate-200 rounded-xl animate-pulse" />)}
        </div>
      ) : displayedProjects.length === 0 ? (
        <div className="pb-card p-10 text-center space-y-2">
          <p className="text-base font-semibold text-navy-900">No projects matched your filters</p>
          <p className="text-sm text-slate-500">Try clearing one or more filters to view more open projects.</p>
          <button type="button" onClick={clearFilters} className="pb-btn-secondary mt-2">
            Reset All Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedProjects.map((project) => (
              <ProjectCardItem
                key={project.id}
                project={project}
                onToggleSave={isAuthenticated ? (p) => saveMutation.mutate(p) : undefined}
              />
            ))}
          </div>

          {!showSavedOnly && data && data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="pb-btn-secondary py-1.5 px-3 text-xs"
              >
                Previous
              </button>
              <span className="text-xs font-medium text-slate-600">
                Page {data.page + 1} of {data.totalPages} ({data.totalElements} projects)
              </span>
              <button
                type="button"
                disabled={data.last}
                onClick={() => setPage((p) => p + 1)}
                className="pb-btn-secondary py-1.5 px-3 text-xs"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
