export type AvailabilityStatus = 'AVAILABLE' | 'OPEN_TO_OPPORTUNITIES' | 'BUSY' | 'NOT_AVAILABLE'
export type ExperienceLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'
export type PreferredExperienceLevel = 'ANY' | ExperienceLevel
export type BackgroundType = 'STUDENT' | 'DEVELOPER' | 'DESIGNER' | 'RESEARCHER' | 'FREELANCER' | 'PROFESSIONAL'
export type ProjectCategory =
  | 'WEB_DEVELOPMENT'
  | 'MOBILE_APPLICATIONS'
  | 'ARTIFICIAL_INTELLIGENCE'
  | 'RESEARCH'
  | 'SOCIAL_IMPACT'
  | 'ENTREPRENEURSHIP'
  | 'DESIGN'
  | 'OTHER'
export type ProjectStage = 'IDEA' | 'PROTOTYPE' | 'MVP' | 'ACTIVE_DEVELOPMENT' | 'LAUNCHED'
export type CollaborationType = 'REMOTE' | 'HYBRID' | 'IN_PERSON' | 'FLEXIBLE'
export type ProjectStatus = 'OPEN' | 'TEAM_FORMING' | 'IN_PROGRESS' | 'COMPLETED' | 'ARCHIVED'
export type SkillPriority = 'REQUIRED' | 'NICE_TO_HAVE'
export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN'
export type RequestType = 'APPLICATION' | 'INVITATION'
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED'
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
export type MilestoneStatus = 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED'
export type NotificationType =
  | 'REQUEST_RECEIVED'
  | 'REQUEST_ACCEPTED'
  | 'REQUEST_REJECTED'
  | 'INVITATION_RECEIVED'
  | 'TASK_ASSIGNED'
  | 'TASK_DEADLINE_APPROACHING'
  | 'TEAM_UPDATE'
  | 'MEMBER_JOINED'

export interface MatchingWeights {
  skillWeight: number
  interestWeight: number
  experienceWeight: number
  availabilityWeight: number
}

export interface Skill {
  id: number
  name: string
  category: string
}

export interface UserSkill {
  id: number
  skillId: number
  skillName: string
  skillCategory: string
  experienceLevel: ExperienceLevel
  description?: string
}

export interface UserProfile {
  id: number
  email?: string | null
  fullName: string
  headline?: string | null
  bio?: string | null
  avatarUrl?: string | null
  backgroundType: BackgroundType
  educationOrBackground?: string | null
  location?: string | null
  availabilityStatus: AvailabilityStatus
  experienceLevel: ExperienceLevel
  weeklyAvailabilityHours: number
  preferredCollaborationRole?: string | null
  preferredCategories: ProjectCategory[]
  interests: string[]
  skills: UserSkill[]
  githubUrl?: string | null
  linkedinUrl?: string | null
  portfolioUrl?: string | null
  matchingWeights: MatchingWeights
  createdAt: string
}

export interface UserSummary {
  id: number
  fullName: string
  headline?: string | null
  avatarUrl?: string | null
  backgroundType: BackgroundType
  experienceLevel: ExperienceLevel
  availabilityStatus: AvailabilityStatus
  weeklyAvailabilityHours: number
  preferredCollaborationRole?: string | null
  skills: UserSkill[]
}

export interface AuthResponse {
  token: string
  user: UserProfile
}

export interface RequiredSkill {
  id: number
  skillId: number
  skillName: string
  skillCategory: string
  minimumExperience: ExperienceLevel
  priority: SkillPriority
}

export interface ProjectMember {
  id: number
  userId: number
  fullName: string
  headline?: string | null
  avatarUrl?: string | null
  projectRole: string
  isOwner: boolean
  experienceLevel: ExperienceLevel
  availabilityStatus: AvailabilityStatus
  joinedAt: string
}

export interface MatchExplanation {
  overallScore: number
  skillScore: number
  interestScore: number
  experienceScore: number
  availabilityScore: number
  weights: MatchingWeights
  matchingSkills: Array<{
    skillName: string
    userLevel: ExperienceLevel
    requiredLevel: ExperienceLevel
    metRequirement: boolean
  }>
  missingSkills: Array<{
    skillName: string
    requiredLevel: ExperienceLevel
    priority: SkillPriority
  }>
  sharedInterests: string[]
  experienceSummary: string
  availabilitySummary: string
  summaryText: string
  isProbability: boolean
}

export interface ProjectCard {
  id: number
  title: string
  description: string
  category: ProjectCategory
  stage: ProjectStage
  collaborationType: CollaborationType
  status: ProjectStatus
  preferredExperienceLevel: PreferredExperienceLevel
  teamSizeLimit: number
  currentMemberCount: number
  expectedDuration: string
  weeklyHoursExpected: number
  owner: UserSummary
  requiredSkills: RequiredSkill[]
  interests: string[]
  isSaved: boolean
  isMember: boolean
  myRequestStatus?: RequestStatus | null
  matchExplanation?: MatchExplanation | null
  createdAt: string
}

export interface ProjectDetail extends ProjectCard {
  problemStatement: string
  proposedSolution: string
  members: ProjectMember[]
  isOwner: boolean
  updatedAt: string
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
}

export interface CollaborationRequest {
  id: number
  projectId: number
  projectTitle: string
  projectCategory: ProjectCategory
  projectStatus: ProjectStatus
  teamSizeLimit: number
  currentMemberCount: number
  applicant: UserSummary
  requestType: RequestType
  introduction: string
  relevantSkills: string
  reasonForJoining: string
  proposedContribution: string
  message?: string | null
  proposedRole?: string | null
  status: RequestStatus
  matchExplanation?: MatchExplanation | null
  createdAt: string
  reviewedAt?: string | null
}

export interface MyRequestsResponse {
  outgoingApplications: CollaborationRequest[]
  incomingApplications: CollaborationRequest[]
  invitations: CollaborationRequest[]
}

export interface TeamSummary {
  projectId: number
  projectTitle: string
  category: ProjectCategory
  stage: ProjectStage
  status: ProjectStatus
  myRole: string
  isOwner: boolean
  teamSizeLimit: number
  memberCount: number
  totalTasks: number
  completedTasks: number
  completionPercentage: number
  members: ProjectMember[]
  joinedAt: string
}

export interface Milestone {
  id: number
  projectId: number
  title: string
  description?: string | null
  dueDate?: string | null
  status: MilestoneStatus
  sortOrder: number
  totalTasks: number
  completedTasks: number
  createdAt: string
}

export interface TaskItem {
  id: number
  projectId: number
  milestoneId?: number | null
  milestoneTitle?: string | null
  title: string
  description?: string | null
  status: TaskStatus
  priority: TaskPriority
  assigneeId?: number | null
  assigneeName?: string | null
  assigneeAvatarUrl?: string | null
  createdById: number
  createdByName: string
  dueDate?: string | null
  overdue: boolean
  completedAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface ProjectProgress {
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  todoTasks: number
  inProgressTasks: number
  reviewTasks: number
  overdueTasks: number
  completionPercentage: number
  totalMilestones: number
  completedMilestones: number
}

export interface ActivityLog {
  id: number
  actorId?: number | null
  actorName: string
  actorAvatarUrl?: string | null
  actionType: string
  description: string
  createdAt: string
}

export interface WorkspaceData {
  project: ProjectDetail
  members: ProjectMember[]
  milestones: Milestone[]
  tasks: TaskItem[]
  progress: ProjectProgress
  activityLogs: ActivityLog[]
}

export interface DiscussionReply {
  id: number
  discussionId: number
  authorId: number
  authorName: string
  authorAvatarUrl?: string | null
  authorRole: string
  content: string
  canEdit: boolean
  createdAt: string
  updatedAt: string
}

export interface Discussion {
  id: number
  projectId: number
  authorId: number
  authorName: string
  authorAvatarUrl?: string | null
  authorHeadline?: string | null
  authorRole: string
  title: string
  content: string
  isPinned: boolean
  isImportant: boolean
  canEdit: boolean
  replies: DiscussionReply[]
  createdAt: string
  updatedAt: string
}

export interface NotificationItem {
  id: number
  type: NotificationType
  title: string
  message: string
  relatedProjectId?: number | null
  relatedEntityId?: number | null
  link?: string | null
  isRead: boolean
  createdAt: string
}

export interface NotificationsResponse {
  items: NotificationItem[]
  unreadCount: number
}

export interface DashboardData {
  recommendedProjects: ProjectCard[]
  createdProjects: ProjectCard[]
  pendingRequests: CollaborationRequest[]
  acceptedInvitations: CollaborationRequest[]
  activeTeams: TeamSummary[]
  recentlyViewedProjects: ProjectCard[]
  unreadNotificationsCount: number
}
