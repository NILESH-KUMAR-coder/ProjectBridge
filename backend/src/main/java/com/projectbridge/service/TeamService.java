package com.projectbridge.service;

import com.projectbridge.domain.entity.Project;
import com.projectbridge.domain.entity.ProjectActivityLog;
import com.projectbridge.domain.entity.ProjectMember;
import com.projectbridge.domain.enums.TaskStatus;
import com.projectbridge.dto.collaboration.TeamSummaryDto;
import com.projectbridge.dto.project.ProjectMemberDto;
import com.projectbridge.exception.BadRequestException;
import com.projectbridge.exception.ForbiddenException;
import com.projectbridge.exception.ResourceNotFoundException;
import com.projectbridge.repository.ProjectActivityLogRepository;
import com.projectbridge.repository.ProjectMemberRepository;
import com.projectbridge.repository.ProjectRepository;
import com.projectbridge.repository.ProjectTaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TeamService {

    private final ProjectMemberRepository memberRepository;
    private final ProjectRepository projectRepository;
    private final ProjectTaskRepository taskRepository;
    private final ProjectActivityLogRepository activityLogRepository;

    public TeamService(
            ProjectMemberRepository memberRepository,
            ProjectRepository projectRepository,
            ProjectTaskRepository taskRepository,
            ProjectActivityLogRepository activityLogRepository
    ) {
        this.memberRepository = memberRepository;
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
        this.activityLogRepository = activityLogRepository;
    }

    @Transactional(readOnly = true)
    public List<ProjectMemberDto> getProjectMembers(Long projectId) {
        if (!projectRepository.existsById(projectId)) {
            throw new ResourceNotFoundException("Project not found");
        }
        return memberRepository.findByProjectIdOrderByIsOwnerDescJoinedAtAsc(projectId).stream()
                .map(this::toMemberDto)
                .toList();
    }

    @Transactional
    public ProjectMemberDto updateMemberRole(Long projectId, Long targetUserId, Long actorId, String newRole) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        if (!project.getOwner().getId().equals(actorId)) {
            throw new ForbiddenException("Only the project owner can change team roles");
        }
        ProjectMember member = memberRepository.findByProjectIdAndUserId(projectId, targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Team member not found"));
        member.setProjectRole(newRole.trim());
        ProjectMember saved = memberRepository.save(member);

        logActivity(project, member.getUser().getFullName() + "'s role updated to " + saved.getProjectRole());
        return toMemberDto(saved);
    }

    @Transactional
    public void removeOrLeaveMember(Long projectId, Long targetUserId, Long actorId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        boolean isOwnerActor = project.getOwner().getId().equals(actorId);
        boolean isSelfLeaving = targetUserId.equals(actorId);

        if (!isOwnerActor && !isSelfLeaving) {
            throw new ForbiddenException("You do not have permission to remove another team member");
        }

        ProjectMember member = memberRepository.findByProjectIdAndUserId(projectId, targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User is not a member of this project"));

        if (Boolean.TRUE.equals(member.getIsOwner())) {
            throw new BadRequestException("The project owner cannot leave their own project");
        }

        String memberName = member.getUser().getFullName();
        memberRepository.delete(member);

        logActivity(project, isSelfLeaving
                ? memberName + " left the project team"
                : memberName + " was removed from the project team");
    }

    @Transactional(readOnly = true)
    public List<TeamSummaryDto> getMyTeams(Long userId) {
        List<ProjectMember> memberships = memberRepository.findByUserIdWithProject(userId);
        return memberships.stream().map(pm -> {
            Project p = pm.getProject();
            List<ProjectMemberDto> members = memberRepository
                    .findByProjectIdOrderByIsOwnerDescJoinedAtAsc(p.getId())
                    .stream()
                    .map(this::toMemberDto)
                    .toList();
            long totalTasks = taskRepository.countByProjectId(p.getId());
            long completedTasks = taskRepository.countByProjectIdAndStatus(p.getId(), TaskStatus.COMPLETED);
            double pct = totalTasks > 0 ? Math.round((completedTasks * 1000.0) / totalTasks) / 10.0 : 0.0;

            return new TeamSummaryDto(
                    p.getId(),
                    p.getTitle(),
                    p.getCategory(),
                    p.getStage(),
                    p.getStatus(),
                    pm.getProjectRole(),
                    Boolean.TRUE.equals(pm.getIsOwner()),
                    p.getTeamSizeLimit(),
                    members.size(),
                    (int) totalTasks,
                    (int) completedTasks,
                    pct,
                    members,
                    pm.getJoinedAt()
            );
        }).toList();
    }

    public ProjectMemberDto toMemberDto(ProjectMember pm) {
        return new ProjectMemberDto(
                pm.getId(),
                pm.getUser().getId(),
                pm.getUser().getFullName(),
                pm.getUser().getHeadline(),
                pm.getUser().getAvatarUrl(),
                pm.getProjectRole(),
                Boolean.TRUE.equals(pm.getIsOwner()),
                pm.getUser().getExperienceLevel(),
                pm.getUser().getAvailabilityStatus(),
                pm.getJoinedAt()
        );
    }

    private void logActivity(Project project, String description) {
        ProjectActivityLog log = new ProjectActivityLog();
        log.setProject(project);
        log.setActor(project.getOwner());
        log.setActionType("TEAM_UPDATED");
        log.setDescription(description);
        activityLogRepository.save(log);
    }
}
