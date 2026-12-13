import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bookmark, FolderKanban, PlusCircle } from 'lucide-react'
import { api } from '../lib/api'
import type { ProjectCard } from '../types/api'
import { ProjectCardItem } from '../components/ProjectCardItem'

export function MyProjectsPage() {
  const [tab, setTab] = useState<'created' | 'saved'>('created')
  const queryClient = useQueryClient()

  const { data: created = [], isLoading: loadingCreated } = useQuery({
    queryKey: ['my-projects'],
    queryFn: () => api.get<ProjectCard[]>('/projects/mine'),
  })

  const { data: saved = [], isLoading: loadingSaved } = useQuery({
    queryKey: ['projects-saved'],
    queryFn: () => api.get<ProjectCard[]>('/projects/saved'),
  })

  const toggleSaveMutation = useMutation({
    mutationFn: async (project: ProjectCard) => {
      if (project.isSaved) {
        await api.delete(`/projects/${project.id}/save`)
      } else {
        await api.post(`/projects/${project.id}/save`)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-projects'] })
      queryClient.invalidateQueries({ queryKey: ['projects-saved'] })
    },
  })

  const items = tab === 'created' ? created : saved
  const loading = tab === 'created' ? loadingCreated : loadingSaved

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">My Projects</h1>
          <p className="text-sm text-slate-600 mt-1">Manage projects you lead and ideas you have bookmarked.</p>
        </div>
        <Link to="/projects/new" className="pb-btn-primary">
          <PlusCircle className="h-4 w-4" /> Create Project
        </Link>
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setTab('created')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
            tab === 'created' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FolderKanban className="h-4 w-4" /> Created ({created.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('saved')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
            tab === 'saved' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Bookmark className="h-4 w-4" /> Saved Favourites ({saved.length})
        </button>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2].map((i) => <div key={i} className="h-56 bg-slate-200 rounded-xl animate-pulse" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="pb-card p-10 text-center space-y-3">
          <p className="text-base font-semibold text-navy-900">
            {tab === 'created' ? 'You have not created any projects yet' : 'No saved projects yet'}
          </p>
          <Link to={tab === 'created' ? '/projects/new' : '/explore'} className="pb-btn-primary">
            {tab === 'created' ? 'Publish Your First Project' : 'Explore Projects'}
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((project) => (
            <ProjectCardItem
              key={project.id}
              project={project}
              onToggleSave={(p) => toggleSaveMutation.mutate(p)}
              showMatchBadge={tab === 'saved'}
            />
          ))}
        </div>
      )}
    </div>
  )
}
