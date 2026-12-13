import type {
  AvailabilityStatus,
  BackgroundType,
  CollaborationType,
  ExperienceLevel,
  MilestoneStatus,
  PreferredExperienceLevel,
  ProjectCategory,
  ProjectStage,
  ProjectStatus,
  RequestStatus,
  TaskPriority,
  TaskStatus,
} from '../types/api'

export const PROJECT_CATEGORIES: { value: ProjectCategory; label: string }[] = [
  { value: 'WEB_DEVELOPMENT', label: 'Web Development' },
  { value: 'MOBILE_APPLICATIONS', label: 'Mobile Applications' },
  { value: 'ARTIFICIAL_INTELLIGENCE', label: 'Artificial Intelligence' },
  { value: 'RESEARCH', label: 'Research' },
  { value: 'SOCIAL_IMPACT', label: 'Social Impact' },
  { value: 'ENTREPRENEURSHIP', label: 'Entrepreneurship' },
  { value: 'DESIGN', label: 'Design' },
  { value: 'OTHER', label: 'Other' },
]

export const PROJECT_STAGES: { value: ProjectStage; label: string }[] = [
  { value: 'IDEA', label: 'Idea' },
  { value: 'PROTOTYPE', label: 'Prototype' },
  { value: 'MVP', label: 'MVP' },
  { value: 'ACTIVE_DEVELOPMENT', label: 'Active Development' },
  { value: 'LAUNCHED', label: 'Launched' },
]

export const PROJECT_STATUSES: { value: ProjectStatus; label: string }[] = [
  { value: 'OPEN', label: 'Open' },
  { value: 'TEAM_FORMING', label: 'Team Forming' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'ARCHIVED', label: 'Archived' },
]

export const COLLABORATION_TYPES: { value: CollaborationType; label: string }[] = [
  { value: 'REMOTE', label: 'Remote' },
  { value: 'HYBRID', label: 'Hybrid' },
  { value: 'IN_PERSON', label: 'In Person' },
  { value: 'FLEXIBLE', label: 'Flexible' },
]

export const EXPERIENCE_LEVELS: { value: ExperienceLevel; label: string }[] = [
  { value: 'BEGINNER', label: 'Beginner' },
  { value: 'INTERMEDIATE', label: 'Intermediate' },
  { value: 'ADVANCED', label: 'Advanced' },
  { value: 'EXPERT', label: 'Expert' },
]

export const PREFERRED_EXPERIENCE_LEVELS: { value: PreferredExperienceLevel; label: string }[] = [
  { value: 'ANY', label: 'Any Level' },
  ...EXPERIENCE_LEVELS,
]

export const BACKGROUND_TYPES: { value: BackgroundType; label: string }[] = [
  { value: 'STUDENT', label: 'Student' },
  { value: 'DEVELOPER', label: 'Developer' },
  { value: 'DESIGNER', label: 'Designer' },
  { value: 'RESEARCHER', label: 'Researcher' },
  { value: 'FREELANCER', label: 'Freelancer' },
  { value: 'PROFESSIONAL', label: 'Professional' },
]

export const AVAILABILITY_STATUSES: { value: AvailabilityStatus; label: string }[] = [
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'OPEN_TO_OPPORTUNITIES', label: 'Open to Opportunities' },
  { value: 'BUSY', label: 'Busy' },
  { value: 'NOT_AVAILABLE', label: 'Not Available' },
]

export const TASK_STATUSES: { value: TaskStatus; label: string }[] = [
  { value: 'TODO', label: 'To Do' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'REVIEW', label: 'Review' },
  { value: 'COMPLETED', label: 'Completed' },
]

export const TASK_PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'URGENT', label: 'Urgent' },
]

export const MILESTONE_STATUSES: { value: MilestoneStatus; label: string }[] = [
  { value: 'PLANNED', label: 'Planned' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
]

export function formatEnum(value?: string | null): string {
  if (!value) return ''
  return value
    .toLowerCase()
    .split('_')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ')
}

export function statusBadgeClass(status: ProjectStatus | RequestStatus | TaskStatus | MilestoneStatus | string): string {
  switch (status) {
    case 'OPEN':
    case 'AVAILABLE':
    case 'COMPLETED':
    case 'ACCEPTED':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    case 'TEAM_FORMING':
    case 'IN_PROGRESS':
    case 'OPEN_TO_OPPORTUNITIES':
    case 'REVIEW':
      return 'bg-blue-50 text-blue-700 border-blue-200'
    case 'PENDING':
    case 'PLANNED':
    case 'BUSY':
      return 'bg-amber-50 text-amber-700 border-amber-200'
    case 'REJECTED':
    case 'NOT_AVAILABLE':
    case 'URGENT':
      return 'bg-rose-50 text-rose-700 border-rose-200'
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200'
  }
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) +
    ' · ' +
    d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
}

export function formatDate(iso?: string | null): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export function initials(name?: string | null): string {
  if (!name) return 'PB'
  const clean = name.replace(/\(Demo\)/gi, '').trim()
  const parts = clean.split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}
