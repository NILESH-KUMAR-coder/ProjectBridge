package com.projectbridge.service;

import com.projectbridge.domain.entity.*;
import com.projectbridge.domain.enums.MilestoneStatus;
import com.projectbridge.domain.enums.NotificationType;
import com.projectbridge.domain.enums.TaskPriority;
import com.projectbridge.domain.enums.TaskStatus;
import com.projectbridge.dto.project.ProjectDetailDto;
import com.projectbridge.dto.project.ProjectMemberDto;
import com.projectbridge.dto.workspace.*;
import com.projectbridge.exception.BadRequestException;
import com.projectbridge.exception.ForbiddenException;
import com.projectbridge.exception.ResourceNotFoundException;
import com.projectbridge.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
public class WorkspaceService {

    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository memberRepository;
    private final ProjectMilestoneRepository milestoneRepository;
    private final ProjectTaskRepository taskRepository;
    private final ProjectActivityLogRepository activityLogRepository;
    private final UserRepository userRepository;
    private final ProjectService projectService;
    private final TeamService teamService;
    private final NotificationService notificationService;

    public WorkspaceService(
            ProjectRepository projectRepository,
            ProjectMemberRepository memberRepository,
            ProjectMilestoneRepository milestoneRepository,
            ProjectTaskRepository taskRepository,
            ProjectActivityLogRepository activityLogRepository,
            UserRepository userRepository,
            ProjectService projectService,
            TeamService teamService,
            NotificationService notificationService
    ) {
        this.projectRepository = projectRepository;
        this.memberRepository = memberRepository;
        this.milestoneRepository = milestoneRepository;
        this.taskRepository = taskRepository;
        this.activityLogRepository = activityLogRepository;
        this.userRepository = userRepository;
        this.projectService = projectService;
        this.teamService = teamService;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public WorkspaceDto getWorkspace(Long projectId, Long userId) {
        Project project = requireProjectAndMembership(projectId, userId);
        User viewer = findUser(userId);

        ProjectDetailDto detail = projectService.toDetailDto(project, viewer);
        List<ProjectMemberDto> members = teamService.getProjectMembers(projectId);
        List<ProjectTask> taskEntities = taskRepository.findByProjectIdOrderByCreatedAtDesc(projectId);
        List<ProjectMilestone> milestoneEntities = milestoneRepository.findByProjectIdOrderBySortOrderAscCreatedAtAsc(projectId);

        List<MilestoneDto> milestones = milestoneEntities.stream()
                .map(m -> toMilestoneDto(m, taskEntities))
                .toList();
        List<TaskDto> tasks = taskEntities.stream()
                .map(this::toTaskDto)
                .toList();
        ProjectProgressDto progress = computeProgress(taskEntities, milestoneEntities);
        List<ActivityLogDto> logs = activityLogRepository.findTop30ByProjectIdOrderByCreatedAtDesc(projectId)
                .stream()
                .map(l -> new ActivityLogDto(
                        l.getId(),
                        l.getActor() != null ? l.getActor().getId() : null,
                        l.getActor() != null ? l.getActor().getFullName() : "System",
                        l.getActor() != null ? l.getActor().getAvatarUrl() : null,
                        l.getActionType(),
                        l.getDescription(),
                        l.getCreatedAt()
                ))
                .toList();

        return new WorkspaceDto(detail, members, milestones, tasks, progress, logs);
    }

    @Transactional
    public TaskDto createTask(Long projectId, Long actorId, TaskRequestDto req) {
        Project project = requireProjectAndMembership(projectId, actorId);
        User actor = findUser(actorId);

        ProjectTask task = new ProjectTask();
        task.setProject(project);
        task.setCreatedBy(actor);
        applyTaskFields(task, project, req);

        ProjectTask saved = taskRepository.save(task);
        logActivity(project, actor, "TASK_CREATED", actor.getFullName() + " created task \"" + saved.getTitle() + "\"");

        if (saved.getAssignee() != null && !saved.getAssignee().getId().equals(actorId)) {
            notificationService.createNotification(
                    saved.getAssignee(),
                    NotificationType.TASK_ASSIGNED,
                    "New task assigned",
                    actor.getFullName() + " assigned you the task \"" + saved.getTitle() + "\" in " + project.getTitle(),
                    project,
                    saved.getId(),
                    "/projects/" + project.getId() + "/workspace"
            );
        }

        return toTaskDto(saved);
    }

    @Transactional
    public TaskDto updateTask(Long taskId, Long actorId, TaskRequestDto req) {
        ProjectTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        Project project = requireProjectAndMembership(task.getProject().getId(), actorId);
        User actor = findUser(actorId);

        Long previousAssigneeId = task.getAssignee() != null ? task.getAssignee().getId() : null;
        TaskStatus previousStatus = task.getStatus();

        applyTaskFields(task, project, req);
        ProjectTask saved = taskRepository.save(task);

        if (previousStatus != saved.getStatus()) {
            logActivity(project, actor, "TASK_STATUS_CHANGED",
                    actor.getFullName() + " moved \"" + saved.getTitle() + "\" to " + saved.getStatus());
        } else {
            logActivity(project, actor, "TASK_UPDATED",
                    actor.getFullName() + " updated task \"" + saved.getTitle() + "\"");
        }

        if (saved.getAssignee() != null
                && !saved.getAssignee().getId().equals(actorId)
                && !saved.getAssignee().getId().equals(previousAssigneeId)) {
            notificationService.createNotification(
                    saved.getAssignee(),
                    NotificationType.TASK_ASSIGNED,
                    "Task assigned to you",
                    actor.getFullName() + " assigned you the task \"" + saved.getTitle() + "\" in " + project.getTitle(),
                    project,
                    saved.getId(),
                    "/projects/" + project.getId() + "/workspace"
            );
        }

        return toTaskDto(saved);
    }

    @Transactional
    public void deleteTask(Long taskId, Long actorId) {
        ProjectTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        Project project = requireProjectAndMembership(task.getProject().getId(), actorId);
        User actor = findUser(actorId);
        String title = task.getTitle();
        taskRepository.delete(task);
        logActivity(project, actor, "TASK_DELETED", actor.getFullName() + " removed task \"" + title + "\"");
    }

    @Transactional
    public MilestoneDto createMilestone(Long projectId, Long actorId, MilestoneRequestDto req) {
        Project project = requireProjectAndMembership(projectId, actorId);
        User actor = findUser(actorId);

        ProjectMilestone milestone = new ProjectMilestone();
        milestone.setProject(project);
        milestone.setTitle(req.title().trim());
        milestone.setDescription(req.description() != null ? req.description().trim() : null);
        milestone.setDueDate(req.dueDate());
        milestone.setStatus(req.status() != null ? req.status() : MilestoneStatus.PLANNED);
        milestone.setSortOrder(req.sortOrder() != null ? req.sortOrder() : 0);

        ProjectMilestone saved = milestoneRepository.save(milestone);
        logActivity(project, actor, "MILESTONE_CREATED", actor.getFullName() + " added milestone \"" + saved.getTitle() + "\"");
        return toMilestoneDto(saved, taskRepository.findByProjectIdOrderByCreatedAtDesc(projectId));
    }

    @Transactional
    public MilestoneDto updateMilestone(Long milestoneId, Long actorId, MilestoneRequestDto req) {
        ProjectMilestone milestone = milestoneRepository.findById(milestoneId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone not found"));
        Project project = requireProjectAndMembership(milestone.getProject().getId(), actorId);
        User actor = findUser(actorId);

        milestone.setTitle(req.title().trim());
        milestone.setDescription(req.description() != null ? req.description().trim() : null);
        milestone.setDueDate(req.dueDate());
        if (req.status() != null) milestone.setStatus(req.status());
        if (req.sortOrder() != null) milestone.setSortOrder(req.sortOrder());

        ProjectMilestone saved = milestoneRepository.save(milestone);
        logActivity(project, actor, "MILESTONE_UPDATED", actor.getFullName() + " updated milestone \"" + saved.getTitle() + "\"");
        return toMilestoneDto(saved, taskRepository.findByProjectIdOrderByCreatedAtDesc(project.getId()));
    }

    @Transactional
    public void deleteMilestone(Long milestoneId, Long actorId) {
        ProjectMilestone milestone = milestoneRepository.findById(milestoneId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone not found"));
        Project project = requireProjectAndMembership(milestone.getProject().getId(), actorId);
        User actor = findUser(actorId);
        String title = milestone.getTitle();
        milestoneRepository.delete(milestone);
        logActivity(project, actor, "MILESTONE_DELETED", actor.getFullName() + " removed milestone \"" + title + "\"");
    }

    public Project requireProjectAndMembership(Long projectId, Long userId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        if (!memberRepository.existsByProjectIdAndUserId(projectId, userId)) {
            throw new ForbiddenException("Only accepted team members can access this project workspace");
        }
        return project;
    }

    private void applyTaskFields(ProjectTask task, Project project, TaskRequestDto req) {
        task.setTitle(req.title().trim());
        task.setDescription(req.description() != null ? req.description().trim() : null);

        TaskStatus nextStatus = req.status() != null ? req.status() : (task.getStatus() != null ? task.getStatus() : TaskStatus.TODO);
        task.setStatus(nextStatus);
        if (nextStatus == TaskStatus.COMPLETED) {
            if (task.getCompletedAt() == null) {
                task.setCompletedAt(Instant.now());
            }
        } else {
            task.setCompletedAt(null);
        }

        task.setPriority(req.priority() != null ? req.priority() : (task.getPriority() != null ? task.getPriority() : TaskPriority.MEDIUM));
        task.setDueDate(req.dueDate());

        if (req.assigneeId() != null) {
            if (!memberRepository.existsByProjectIdAndUserId(project.getId(), req.assigneeId())) {
                throw new BadRequestException("Task assignee must be a member of this project team");
            }
            task.setAssignee(findUser(req.assigneeId()));
        } else {
            task.setAssignee(null);
        }

        if (req.milestoneId() != null) {
            ProjectMilestone milestone = milestoneRepository.findById(req.milestoneId())
                    .orElseThrow(() -> new ResourceNotFoundException("Milestone not found"));
            if (!milestone.getProject().getId().equals(project.getId())) {
                throw new BadRequestException("Milestone does not belong to this project");
            }
            task.setMilestone(milestone);
        } else {
            task.setMilestone(null);
        }
    }

    private ProjectProgressDto computeProgress(List<ProjectTask> tasks, List<ProjectMilestone> milestones) {
        long total = tasks.size();
        long completed = tasks.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
        long todo = tasks.stream().filter(t -> t.getStatus() == TaskStatus.TODO).count();
        long inProgress = tasks.stream().filter(t -> t.getStatus() == TaskStatus.IN_PROGRESS).count();
        long review = tasks.stream().filter(t -> t.getStatus() == TaskStatus.REVIEW).count();
        long pending = total - completed;
        LocalDate today = LocalDate.now();
        long overdue = tasks.stream()
                .filter(t -> t.getStatus() != TaskStatus.COMPLETED && t.getDueDate() != null && t.getDueDate().isBefore(today))
                .count();
        double pct = total > 0 ? Math.round((completed * 1000.0) / total) / 10.0 : 0.0;
        long totalMilestones = milestones.size();
        long completedMilestones = milestones.stream().filter(m -> m.getStatus() == MilestoneStatus.COMPLETED).count();

        return new ProjectProgressDto(
                total, completed, pending, todo, inProgress, review, overdue, pct, totalMilestones, completedMilestones
        );
    }

    private MilestoneDto toMilestoneDto(ProjectMilestone m, List<ProjectTask> allTasks) {
        List<ProjectTask> linked = allTasks.stream()
                .filter(t -> t.getMilestone() != null && t.getMilestone().getId().equals(m.getId()))
                .toList();
        int completed = (int) linked.stream().filter(t -> t.getStatus() == TaskStatus.COMPLETED).count();
        return new MilestoneDto(
                m.getId(),
                m.getProject().getId(),
                m.getTitle(),
                m.getDescription(),
                m.getDueDate(),
                m.getStatus(),
                m.getSortOrder(),
                linked.size(),
                completed,
                m.getCreatedAt()
        );
    }

    private TaskDto toTaskDto(ProjectTask t) {
        boolean overdue = t.getStatus() != TaskStatus.COMPLETED
                && t.getDueDate() != null
                && t.getDueDate().isBefore(LocalDate.now());
        return new TaskDto(
                t.getId(),
                t.getProject().getId(),
                t.getMilestone() != null ? t.getMilestone().getId() : null,
                t.getMilestone() != null ? t.getMilestone().getTitle() : null,
                t.getTitle(),
                t.getDescription(),
                t.getStatus(),
                t.getPriority(),
                t.getAssignee() != null ? t.getAssignee().getId() : null,
                t.getAssignee() != null ? t.getAssignee().getFullName() : null,
                t.getAssignee() != null ? t.getAssignee().getAvatarUrl() : null,
                t.getCreatedBy().getId(),
                t.getCreatedBy().getFullName(),
                t.getDueDate(),
                overdue,
                t.getCompletedAt(),
                t.getCreatedAt(),
                t.getUpdatedAt()
        );
    }

    private void logActivity(Project project, User actor, String type, String description) {
        ProjectActivityLog log = new ProjectActivityLog();
        log.setProject(project);
        log.setActor(actor);
        log.setActionType(type);
        log.setDescription(description);
        activityLogRepository.save(log);
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
