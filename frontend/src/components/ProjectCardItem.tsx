import { Link } from 'react-router-dom'
import { Bookmark, Clock, Users, Sparkles, ArrowUpRight } from 'lucide-react'
import type { ProjectCard } from '../types/api'
import { formatEnum, statusBadgeClass } from '../lib/formatters'
import { Avatar } from './Avatar'

interface ProjectCardItemProps {
  project: ProjectCard
  onToggleSave?: (project: ProjectCard) => void
  showMatchBadge?: boolean
}

export function ProjectCardItem({ project, onToggleSave, showMatchBadge = true }: ProjectCardItemProps) {
  return (
    <div className="pb-card p-5 flex flex-col justify-between gap-4 hover:border-slate-300 hover:shadow-md transition">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-navy-50 text-navy-800 px-2.5 py-0.5 text-xs font-semibold">
              {formatEnum(project.category)}
            </span>
            <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${statusBadgeClass(project.status)}`}>
              {formatEnum(project.status)}
            </span>
            <span className="inline-flex items-center rounded-md bg-slate-100 text-slate-700 px-2 py-0.5 text-xs font-medium">
              {formatEnum(project.stage)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {showMatchBadge && project.matchExplanation && (
              <span
                title="Weighted Compatibility Score (0–100)"
                className="inline-flex items-center gap-1 rounded-full bg-brand-50 text-brand-700 border border-brand-200 px-2.5 py-0.5 text-xs font-bold"
              >
                <Sparkles className="h-3 w-3" />
                {project.matchExplanation.overallScore}% Match
              </span>
            )}
            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(project)}
                aria-label={project.isSaved ? 'Remove from saved projects' : 'Save project'}
                className={`p-1.5 rounded-lg border transition ${
                  project.isSaved
                    ? 'bg-navy-900 text-white border-navy-900'
                    : 'bg-white text-slate-500 border-slate-200 hover:text-navy-900 hover:border-slate-300'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${project.isSaved ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>
        </div>

        <div>
          <Link
            to={`/projects/${project.id}`}
            className="text-base font-bold text-navy-900 hover:text-brand-600 transition inline-flex items-center gap-1 group"
          >
            <span>{project.title}</span>
            <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition" />
          </Link>
          <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 leading-relaxed">{project.description}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {project.requiredSkills.slice(0, 5).map((rs) => (
            <span
              key={rs.id}
              className="inline-flex items-center rounded-md bg-slate-100 text-navy-800 px-2 py-0.5 text-xs font-medium"
            >
              {rs.skillName}
            </span>
          ))}
          {project.requiredSkills.length > 5 && (
            <span className="text-xs text-slate-400 self-center">+{project.requiredSkills.length - 5} more</span>
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
        <Link to={`/users/${project.owner.id}`} className="flex items-center gap-2 min-w-0 hover:opacity-80">
          <Avatar name={project.owner.fullName} avatarUrl={project.owner.avatarUrl} size="sm" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-navy-900 truncate">{project.owner.fullName}</p>
            <p className="text-[11px] text-slate-500 truncate">{formatEnum(project.collaborationType)}</p>
          </div>
        </Link>

        <div className="flex items-center gap-3 text-xs text-slate-600 shrink-0">
          <span className="inline-flex items-center gap-1" title="Team size">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            {project.currentMemberCount}/{project.teamSizeLimit}
          </span>
          <span className="inline-flex items-center gap-1" title="Expected duration">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {project.expectedDuration}
          </span>
        </div>
      </div>
    </div>
  )
}
