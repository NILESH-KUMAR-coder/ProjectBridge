import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  FolderKanban,
  ListTodo,
  MessageSquare,
  Milestone as MilestoneIcon,
  Plus,
  Trash2,
} from 'lucide-react'
import { api, ApiError } from '../lib/api'
import type {
  MilestoneStatus,
  TaskItem,
  TaskPriority,
  TaskStatus,
  WorkspaceData,
} from '../types/api'
import {
  MILESTONE_STATUSES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  formatDate,
  formatDateTime,
  formatEnum,
  statusBadgeClass,
} from '../lib/formatters'
import { Avatar } from '../components/Avatar'

const CHART_COLORS = ['#64748b', '#2563eb', '#f59e0b', '#10b981']

export function WorkspacePage({ initialTab = 'board' }: { initialTab?: 'board' | 'tasks' | 'flow' }) {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'milestones' | 'flow'>(
    initialTab === 'tasks' ? 'tasks' : initialTab === 'flow' ? 'flow' : 'overview'
  )

  // Task creation state
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDesc, setTaskDesc] = useState('')
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('MEDIUM')
  const [taskAssigneeId, setTaskAssigneeId] = useState<string>('')
  const [taskMilestoneId, setTaskMilestoneId] = useState<string>('')
  const [taskDueDate, setTaskDueDate] = useState<string>('')
  const [taskError, setTaskError] = useState<string | null>(null)

  // Milestone creation state
  const [msTitle, setMsTitle] = useState('')
  const [msDesc, setMsDesc] = useState('')
  const [msDueDate, setMsDueDate] = useState('')

  const { data: workspace, isLoading, error } = useQuery({
    queryKey: ['workspace', id],
    queryFn: () => api.get<WorkspaceData>(`/projects/${id}/workspace`),
    enabled: !!id,
  })

  const createTaskMutation = useMutation({
    mutationFn: () =>
      api.post(`/projects/${id}/tasks`, {
        title: taskTitle,
        description: taskDesc || undefined,
        status: 'TODO',
        priority: taskPriority,
        assigneeId: taskAssigneeId ? Number(taskAssigneeId) : null,
        milestoneId: taskMilestoneId ? Number(taskMilestoneId) : null,
        dueDate: taskDueDate || null,
      }),
    onSuccess: () => {
      setTaskTitle('')
      setTaskDesc('')
      setTaskDueDate('')
      setTaskError(null)
      queryClient.invalidateQueries({ queryKey: ['workspace', id] })
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
    onError: (err) => setTaskError(err instanceof ApiError ? err.message : 'Unable to create task'),
  })

  const updateTaskMutation = useMutation({
    mutationFn: ({ task, nextStatus, nextAssigneeId }: { task: TaskItem; nextStatus?: TaskStatus; nextAssigneeId?: number | null }) =>
      api.put(`/tasks/${task.id}`, {
        title: task.title,
        description: task.description,
        status: nextStatus ?? task.status,
        priority: task.priority,
        assigneeId: nextAssigneeId !== undefined ? nextAssigneeId : task.assigneeId,
        milestoneId: task.milestoneId,
        dueDate: task.dueDate,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace', id] })
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  const deleteTaskMutation = useMutation({
    mutationFn: (taskId: number) => api.delete(`/tasks/${taskId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['workspace', id] }),
  })

  const createMilestoneMutation = useMutation({
    mutationFn: () =>
      api.post(`/projects/${id}/milestones`, {
        title: msTitle,
        description: msDesc || undefined,
        dueDate: msDueDate || null,
        status: 'PLANNED',
      }),
    onSuccess: () => {
      setMsTitle('')
      setMsDesc('')
      setMsDueDate('')
      queryClient.invalidateQueries({ queryKey: ['workspace', id] })
    },
  })

  const updateMilestoneStatusMutation = useMutation({
    mutationFn: ({ milestoneId, title, description, dueDate, status }: {
      milestoneId: number
      title: string
      description?: string | null
      dueDate?: string | null
      status: MilestoneStatus
    }) => api.put(`/milestones/${milestoneId}`, { title, description, dueDate, status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['workspace', id] }),
  })

  // React Flow Nodes & Edges visualizing Project -> Team Members & Milestones
  const { flowNodes, flowEdges } = useMemo(() => {
    if (!workspace) return { flowNodes: [] as Node[], flowEdges: [] as Edge[] }
    const nodes: Node[] = [
      {
        id: 'project-root',
        position: { x: 280, y: 20 },
        data: { label: `${workspace.project.title} (${workspace.progress.completionPercentage}% Done)` },
        style: {
          background: '#0b1733',
          color: '#ffffff',
          borderRadius: '10px',
          padding: '10px 16px',
          fontWeight: 700,
          fontSize: '12px',
          width: 260,
        },
      },
    ]
    const edges: Edge[] = []

    workspace.members.forEach((m, idx) => {
      const nodeId = `member-${m.userId}`
      nodes.push({
        id: nodeId,
        position: { x: 40 + idx * 210, y: 150 },
        data: { label: `${m.fullName}\n(${m.projectRole})` },
        style: {
          background: '#eff6ff',
          border: '1px solid #93c5fd',
          color: '#0b1733',
          borderRadius: '8px',
          padding: '8px 12px',
          fontSize: '11px',
          fontWeight: 600,
          whiteSpace: 'pre-line',
          width: 185,
        },
      })
      edges.push({ id: `e-proj-${nodeId}`, source: 'project-root', target: nodeId, animated: true })
    })

    workspace.milestones.forEach((ms, idx) => {
      const msId = `ms-${ms.id}`
      nodes.push({
        id: msId,
        position: { x: 80 + idx * 230, y: 290 },
        data: { label: `${ms.title}\n${ms.completedTasks}/${ms.totalTasks} tasks · ${formatEnum(ms.status)}` },
        style: {
          background: ms.status === 'COMPLETED' ? '#ecfdf5' : '#ffffff',
          border: ms.status === 'COMPLETED' ? '1px solid #34d399' : '1px solid #cbd5e1',
          color: '#0b1733',
          borderRadius: '8px',
          padding: '8px 12px',
          fontSize: '11px',
          whiteSpace: 'pre-line',
          width: 205,
        },
      })
      edges.push({ id: `e-root-${msId}`, source: 'project-root', target: msId })
    })

    return { flowNodes: nodes, flowEdges: edges }
  }, [workspace])

  if (isLoading) {
    return <div className="h-96 bg-slate-200 rounded-xl animate-pulse" />
  }

  if (error || !workspace) {
    const msg = error instanceof ApiError ? error.message : 'Unable to load workspace'
    return (
      <div className="pb-card p-10 text-center space-y-3 max-w-xl mx-auto">
        <AlertTriangle className="h-8 w-8 text-amber-600 mx-auto" />
        <h2 className="text-lg font-bold text-navy-900">Workspace Access Restricted</h2>
        <p className="text-sm text-slate-600">{msg}</p>
        <Link to={`/projects/${id}`} className="pb-btn-primary">Back to Project Details</Link>
      </div>
    )
  }

  const { project, members, milestones, tasks, progress, activityLogs } = workspace
  const pieData = [
    { name: 'To Do', value: progress.todoTasks },
    { name: 'In Progress', value: progress.inProgressTasks },
    { name: 'Review', value: progress.reviewTasks },
    { name: 'Completed', value: progress.completedTasks },
  ].filter((d) => d.value > 0)

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to={`/projects/${project.id}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-900">
            <ArrowLeft className="h-3.5 w-3.5" /> Project Overview
          </Link>
          <h1 className="text-2xl font-bold text-navy-950 mt-1 flex items-center gap-2">
            <FolderKanban className="h-6 w-6 text-brand-600" /> {project.title} Workspace
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to={`/projects/${project.id}/discussions`} className="pb-btn-secondary py-2 px-3.5 text-xs">
            <MessageSquare className="h-4 w-4" /> Team Discussions
          </Link>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[
          { key: 'overview', label: 'Overview & Progress' },
          { key: 'tasks', label: `Tasks (${tasks.length})` },
          { key: 'milestones', label: `Milestones (${milestones.length})` },
          { key: 'flow', label: 'Team & Milestone Map' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key as typeof activeTab)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              activeTab === t.key ? 'bg-navy-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Progress KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="pb-card p-4">
          <p className="text-xs text-slate-500">Total Tasks</p>
          <p className="text-2xl font-bold text-navy-950 mt-1">{progress.totalTasks}</p>
        </div>
        <div className="pb-card p-4">
          <p className="text-xs text-slate-500">Completed Tasks</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{progress.completedTasks}</p>
        </div>
        <div className="pb-card p-4">
          <p className="text-xs text-slate-500">Pending Tasks</p>
          <p className="text-2xl font-bold text-brand-600 mt-1">{progress.pendingTasks}</p>
        </div>
        <div className="pb-card p-4">
          <p className="text-xs text-slate-500">Overdue Tasks</p>
          <p className={`text-2xl font-bold mt-1 ${progress.overdueTasks > 0 ? 'text-rose-600' : 'text-navy-950'}`}>
            {progress.overdueTasks}
          </p>
        </div>
        <div className="pb-card p-4">
          <p className="text-xs text-slate-500">Milestones Done</p>
          <p className="text-2xl font-bold text-navy-950 mt-1">
            {progress.completedMilestones}/{progress.totalMilestones}
          </p>
        </div>
      </div>

      {/* Overview & Analytics Tab */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            <div className="pb-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-navy-950">Project Progress</h2>
                <span className="text-sm font-bold text-brand-600">{progress.completionPercentage}% Complete</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-brand-600 rounded-full transition-all" style={{ width: `${progress.completionPercentage}%` }} />
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{project.description}</p>

              {pieData.length > 0 ? (
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={78} paddingAngle={3}>
                        {pieData.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-4 text-center">Add tasks in the Tasks tab to visualize task distribution.</p>
              )}
            </div>

            <div className="pb-card p-6 space-y-4">
              <h2 className="text-base font-bold text-navy-950">Team Members ({members.length}/{project.teamSizeLimit})</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {members.map((m) => (
                  <Link key={m.id} to={`/users/${m.userId}`} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 hover:border-brand-300">
                    <Avatar name={m.fullName} avatarUrl={m.avatarUrl} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy-900 truncate">{m.fullName}</p>
                      <p className="text-xs text-slate-500 truncate">{m.projectRole}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 pb-card p-6 space-y-4">
            <h2 className="text-base font-bold text-navy-950">Recent Team Activity</h2>
            {activityLogs.length === 0 ? (
              <p className="text-sm text-slate-500">No activity recorded yet.</p>
            ) : (
              <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                {activityLogs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 text-xs border-b border-slate-100 pb-3 last:border-0">
                    <Avatar name={log.actorName} avatarUrl={log.actorAvatarUrl} size="sm" />
                    <div className="min-w-0">
                      <p className="text-navy-900 font-medium">{log.description}</p>
                      <p className="text-slate-400 mt-0.5">{formatDateTime(log.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Task Management Tab */}
      {activeTab === 'tasks' && (
        <div className="space-y-6">
          <div className="pb-card p-5 space-y-4">
            <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
              <ListTodo className="h-4 w-4 text-brand-600" /> Create New Task
            </h2>
            {taskError && <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">{taskError}</div>}
            <div className="grid sm:grid-cols-12 gap-3">
              <div className="sm:col-span-4">
                <input
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="Task title..."
                  className="pb-input"
                />
              </div>
              <div className="sm:col-span-2">
                <select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value as TaskPriority)} className="pb-input">
                  {TASK_PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <select value={taskAssigneeId} onChange={(e) => setTaskAssigneeId(e.target.value)} className="pb-input">
                  <option value="">Unassigned</option>
                  {members.map((m) => <option key={m.userId} value={m.userId}>{m.fullName}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <select value={taskMilestoneId} onChange={(e) => setTaskMilestoneId(e.target.value)} className="pb-input">
                  <option value="">No milestone</option>
                  {milestones.map((ms) => <option key={ms.id} value={ms.id}>{ms.title}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <input type="date" value={taskDueDate} onChange={(e) => setTaskDueDate(e.target.value)} className="pb-input" />
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <input
                value={taskDesc}
                onChange={(e) => setTaskDesc(e.target.value)}
                placeholder="Optional task description..."
                className="pb-input flex-1 min-w-[220px]"
              />
              <button
                type="button"
                disabled={!taskTitle.trim() || createTaskMutation.isPending}
                onClick={() => createTaskMutation.mutate()}
                className="pb-btn-primary"
              >
                <Plus className="h-4 w-4" /> Add Task
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {tasks.length === 0 ? (
              <div className="pb-card p-8 text-center text-sm text-slate-500">No tasks yet. Create your first task above.</div>
            ) : (
              tasks.map((task) => (
                <div key={task.id} className="pb-card p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(task.status)}`}>
                        {formatEnum(task.status)}
                      </span>
                      <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClass(task.priority)}`}>
                        {formatEnum(task.priority)}
                      </span>
                      {task.milestoneTitle && (
                        <span className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                          {task.milestoneTitle}
                        </span>
                      )}
                      {task.overdue && (
                        <span className="text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">
                          Overdue
                        </span>
                      )}
                    </div>
                    <p className="font-semibold text-sm text-navy-950">{task.title}</p>
                    {task.description && <p className="text-xs text-slate-600">{task.description}</p>}
                    <p className="text-[11px] text-slate-500 flex items-center gap-3">
                      {task.dueDate && (
                        <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" /> Due {formatDate(task.dueDate)}</span>
                      )}
                      <span>Created by {task.createdByName}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`Assign ${task.title}`}
                      value={task.assigneeId ?? ''}
                      onChange={(e) =>
                        updateTaskMutation.mutate({
                          task,
                          nextAssigneeId: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                      className="pb-input w-auto py-1.5 text-xs"
                    >
                      <option value="">Unassigned</option>
                      {members.map((m) => <option key={m.userId} value={m.userId}>{m.fullName}</option>)}
                    </select>

                    <select
                      aria-label={`Status for ${task.title}`}
                      value={task.status}
                      onChange={(e) => updateTaskMutation.mutate({ task, nextStatus: e.target.value as TaskStatus })}
                      className="pb-input w-auto py-1.5 text-xs"
                    >
                      {TASK_STATUSES.map((st) => <option key={st.value} value={st.value}>{st.label}</option>)}
                    </select>

                    <button
                      type="button"
                      onClick={() => deleteTaskMutation.mutate(task.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                      aria-label={`Delete ${task.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Milestones Tab */}
      {activeTab === 'milestones' && (
        <div className="space-y-6">
          <div className="pb-card p-5 space-y-3">
            <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
              <MilestoneIcon className="h-4 w-4 text-brand-600" /> Add Milestone
            </h2>
            <div className="grid sm:grid-cols-12 gap-3">
              <input
                value={msTitle}
                onChange={(e) => setMsTitle(e.target.value)}
                placeholder="Milestone title..."
                className="pb-input sm:col-span-5"
              />
              <input
                value={msDesc}
                onChange={(e) => setMsDesc(e.target.value)}
                placeholder="Deliverable summary..."
                className="pb-input sm:col-span-4"
              />
              <input
                type="date"
                value={msDueDate}
                onChange={(e) => setMsDueDate(e.target.value)}
                className="pb-input sm:col-span-3"
              />
            </div>
            <button
              type="button"
              disabled={!msTitle.trim() || createMilestoneMutation.isPending}
              onClick={() => createMilestoneMutation.mutate()}
              className="pb-btn-primary"
            >
              <Plus className="h-4 w-4" /> Create Milestone
            </button>
          </div>

          <div className="space-y-3">
            {milestones.map((ms) => (
              <div key={ms.id} className="pb-card p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`h-4 w-4 ${ms.status === 'COMPLETED' ? 'text-emerald-600' : 'text-slate-400'}`} />
                    <h3 className="font-bold text-navy-950">{ms.title}</h3>
                    <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${statusBadgeClass(ms.status)}`}>
                      {formatEnum(ms.status)}
                    </span>
                  </div>
                  {ms.description && <p className="text-sm text-slate-600">{ms.description}</p>}
                  <p className="text-xs text-slate-500">
                    {ms.completedTasks}/{ms.totalTasks} linked tasks completed {ms.dueDate ? `· Due ${formatDate(ms.dueDate)}` : ''}
                  </p>
                </div>

                <select
                  value={ms.status}
                  onChange={(e) =>
                    updateMilestoneStatusMutation.mutate({
                      milestoneId: ms.id,
                      title: ms.title,
                      description: ms.description,
                      dueDate: ms.dueDate,
                      status: e.target.value as MilestoneStatus,
                    })
                  }
                  className="pb-input w-auto py-1.5 text-xs"
                >
                  {MILESTONE_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive React Flow Team & Milestone Map */}
      {activeTab === 'flow' && (
        <div className="pb-card p-5 space-y-3">
          <div>
            <h2 className="text-base font-bold text-navy-950">Interactive Team & Milestone Map</h2>
            <p className="text-xs text-slate-500">Visualizing active team roles and milestone progress for {project.title}</p>
          </div>
          <div className="h-[440px] w-full rounded-xl border border-slate-200 bg-slate-50">
            <ReactFlow nodes={flowNodes} edges={flowEdges} fitView>
              <Background />
              <Controls />
              <MiniMap />
            </ReactFlow>
          </div>
        </div>
      )}
    </div>
  )
}
