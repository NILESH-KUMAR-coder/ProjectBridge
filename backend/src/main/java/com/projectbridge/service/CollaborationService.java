package com.projectbridge.service;

import com.projectbridge.domain.entity.CollaborationRequest;
import com.projectbridge.domain.entity.Project;
import com.projectbridge.domain.entity.ProjectActivityLog;
import com.projectbridge.domain.entity.ProjectMember;
import com.projectbridge.domain.entity.User;
import com.projectbridge.domain.enums.NotificationType;
import com.projectbridge.domain.enums.ProjectStatus;
import com.projectbridge.domain.enums.RequestStatus;
import com.projectbridge.domain.enums.RequestType;
import com.projectbridge.dto.collaboration.*;
import com.projectbridge.dto.project.MatchExplanationDto;
import com.projectbridge.exception.BadRequestException;
import com.projectbridge.exception.ConflictException;
import com.projectbridge.exception.ForbiddenException;
import com.projectbridge.exception.ResourceNotFoundException;
import com.projectbridge.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class CollaborationService {

    private final CollaborationRequestRepository requestRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final ProjectActivityLogRepository activityLogRepository;
    private final MatchingService matchingService;
    private final NotificationService notificationService;
    private final UserMapper userMapper;

    public CollaborationService(
            CollaborationRequestRepository requestRepository,
            ProjectRepository projectRepository,
            UserRepository userRepository,
            ProjectMemberRepository projectMemberRepository,
            ProjectActivityLogRepository activityLogRepository,
            MatchingService matchingService,
            NotificationService notificationService,
            UserMapper userMapper
    ) {
        this.requestRepository = requestRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.projectMemberRepository = projectMemberRepository;
        this.activityLogRepository = activityLogRepository;
        this.matchingService = matchingService;
        this.notificationService = notificationService;
        this.userMapper = userMapper;
    }

    @Transactional
    public CollaborationRequestDto submitApplication(Long projectId, Long applicantId, CreateCollaborationRequestDto dto) {
        Project project = findProject(projectId);
        User applicant = findUser(applicantId);

        if (project.getOwner().getId().equals(applicantId)) {
            throw new BadRequestException("You are the owner of this project");
        }
        if (projectMemberRepository.existsByProjectIdAndUserId(projectId, applicantId)) {
            throw new ConflictException("You are already a member of this project");
        }
        if (requestRepository.existsByProjectIdAndApplicantIdAndStatus(projectId, applicantId, RequestStatus.PENDING)) {
            throw new ConflictException("You already have a pending request for this project");
        }
        if (project.getStatus() == ProjectStatus.COMPLETED || project.getStatus() == ProjectStatus.ARCHIVED) {
            throw new BadRequestException("This project is no longer accepting applications");
        }
        long currentMembers = projectMemberRepository.countByProjectId(projectId);
        if (currentMembers >= project.getTeamSizeLimit()) {
            throw new ConflictException("This project team is already at full capacity");
        }

        MatchExplanationDto match = matchingService.calculateMatch(applicant, project);

        CollaborationRequest req = new CollaborationRequest();
        req.setProject(project);
        req.setApplicant(applicant);
        req.setRequestType(RequestType.APPLICATION);
        req.setIntroduction(dto.introduction().trim());
        req.setRelevantSkills(dto.relevantSkills().trim());
        req.setReasonForJoining(dto.reasonForJoining().trim());
        req.setProposedContribution(dto.proposedContribution().trim());
        req.setMessage(dto.message() != null ? dto.message().trim() : null);
        req.setProposedRole(dto.proposedRole() != null && !dto.proposedRole().isBlank()
                ? dto.proposedRole().trim()
                : applicant.getPreferredCollaborationRole());
        req.setStatus(RequestStatus.PENDING);
        req.setMatchScoreSnapshot(match.overallScore());

        CollaborationRequest saved = requestRepository.save(req);

        notificationService.createNotification(
                project.getOwner(),
                NotificationType.REQUEST_RECEIVED,
                "New collaboration application",
                applicant.getFullName() + " applied to join \"" + project.getTitle() + "\" (compatibility score: " + match.overallScore() + "/100).",
                project,
                saved.getId(),
                "/requests"
        );

        return toDto(saved, match);
    }

    @Transactional
    public CollaborationRequestDto sendInvitation(Long projectId, Long ownerId, CreateInvitationDto dto) {
        Project project = findProject(projectId);
        if (!project.getOwner().getId().equals(ownerId)) {
            throw new ForbiddenException("Only the project owner can send invitations");
        }
        User invitee = findUser(dto.userId());
        if (projectMemberRepository.existsByProjectIdAndUserId(projectId, invitee.getId())) {
            throw new ConflictException("This user is already a member of the project");
        }
        if (requestRepository.existsByProjectIdAndApplicantIdAndStatus(projectId, invitee.getId(), RequestStatus.PENDING)) {
            throw new ConflictException("A pending request or invitation already exists for this user");
        }
        long currentMembers = projectMemberRepository.countByProjectId(projectId);
        if (currentMembers >= project.getTeamSizeLimit()) {
            throw new ConflictException("Project team is already at full capacity");
        }

        MatchExplanationDto match = matchingService.calculateMatch(invitee, project);

        CollaborationRequest inv = new CollaborationRequest();
        inv.setProject(project);
        inv.setApplicant(invitee);
        inv.setRequestType(RequestType.INVITATION);
        inv.setIntroduction("Invitation from " + project.getOwner().getFullName());
        inv.setRelevantSkills(invitee.getSkills().stream().map(us -> us.getSkill().getName()).reduce((a, b) -> a + ", " + b).orElse("Profile match"));
        inv.setReasonForJoining("Invited to collaborate on " + project.getTitle());
        inv.setProposedContribution(dto.proposedRole() != null ? "Suggested role: " + dto.proposedRole() : "Core team contributor");
        inv.setMessage(dto.message() != null ? dto.message().trim() : null);
        inv.setProposedRole(dto.proposedRole() != null ? dto.proposedRole().trim() : "Collaborator");
        inv.setStatus(RequestStatus.PENDING);
        inv.setMatchScoreSnapshot(match.overallScore());

        CollaborationRequest saved = requestRepository.save(inv);

        notificationService.createNotification(
                invitee,
                NotificationType.INVITATION_RECEIVED,
                "Collaboration invitation received",
                project.getOwner().getFullName() + " invited you to join \"" + project.getTitle() + "\".",
                project,
                saved.getId(),
                "/requests"
        );

        return toDto(saved, match);
    }

    @Transactional(readOnly = true)
    public List<CollaborationRequestDto> getProjectRequests(Long projectId, Long requesterId) {
        Project project = findProject(projectId);
        if (!project.getOwner().getId().equals(requesterId)) {
            throw new ForbiddenException("Only the project owner can view project applications");
        }
        return requestRepository.findByProjectIdOrderByCreatedAtDesc(projectId).stream()
                .map(r -> toDto(r, matchingService.calculateMatch(r.getApplicant(), r.getProject())))
                .toList();
    }

    @Transactional(readOnly = true)
    public MyRequestsResponseDto getMyRequests(Long userId) {
        List<CollaborationRequest> myEntries = requestRepository.findByApplicantIdOrderByCreatedAtDesc(userId);
        List<CollaborationRequestDto> outgoing = myEntries.stream()
                .filter(r -> r.getRequestType() == RequestType.APPLICATION)
                .map(r -> toDto(r, matchingService.calculateMatch(r.getApplicant(), r.getProject())))
                .toList();
        List<CollaborationRequestDto> invitations = myEntries.stream()
                .filter(r -> r.getRequestType() == RequestType.INVITATION)
                .map(r -> toDto(r, matchingService.calculateMatch(r.getApplicant(), r.getProject())))
                .toList();

        List<Project> ownedProjects = projectRepository.findByOwnerIdOrderByCreatedAtDesc(userId);
        List<CollaborationRequestDto> incoming = ownedProjects.stream()
                .flatMap(p -> requestRepository.findByProjectIdOrderByCreatedAtDesc(p.getId()).stream())
                .filter(r -> r.getRequestType() == RequestType.APPLICATION)
                .map(r -> toDto(r, matchingService.calculateMatch(r.getApplicant(), r.getProject())))
                .toList();

        return new MyRequestsResponseDto(outgoing, incoming, invitations);
    }

    @Transactional
    public CollaborationRequestDto acceptRequest(Long requestId, Long actorId, AcceptRequestDto dto) {
        CollaborationRequest req = findRequest(requestId);
        Project project = req.getProject();
        User applicant = req.getApplicant();
        User actor = findUser(actorId);

        if (req.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("Only pending requests can be accepted");
        }

        if (req.getRequestType() == RequestType.APPLICATION) {
            if (!project.getOwner().getId().equals(actorId)) {
                throw new ForbiddenException("Only the project owner can accept applications");
            }
        } else {
            if (!applicant.getId().equals(actorId)) {
                throw new ForbiddenException("Only the invited user can accept this invitation");
            }
        }

        if (projectMemberRepository.existsByProjectIdAndUserId(project.getId(), applicant.getId())) {
            throw new ConflictException("User is already a member of this project");
        }

        long currentMemberCount = projectMemberRepository.countByProjectId(project.getId());
        if (currentMemberCount >= project.getTeamSizeLimit()) {
            throw new ConflictException("Cannot accept request: project team has reached its limit of " + project.getTeamSizeLimit() + " members");
        }

        String assignedRole = (dto != null && dto.assignedRole() != null && !dto.assignedRole().isBlank())
                ? dto.assignedRole().trim()
                : (req.getProposedRole() != null && !req.getProposedRole().isBlank() ? req.getProposedRole() : "Contributor");

        ProjectMember member = new ProjectMember();
        member.setProject(project);
        member.setUser(applicant);
        member.setProjectRole(assignedRole);
        member.setIsOwner(false);
        projectMemberRepository.save(member);

        req.setStatus(RequestStatus.ACCEPTED);
        req.setReviewedBy(actor);
        req.setReviewedAt(Instant.now());
        CollaborationRequest saved = requestRepository.save(req);

        if (project.getStatus() == ProjectStatus.OPEN) {
            project.setStatus(ProjectStatus.TEAM_FORMING);
            projectRepository.save(project);
        }

        ProjectActivityLog log = new ProjectActivityLog();
        log.setProject(project);
        log.setActor(applicant);
        log.setActionType("MEMBER_JOINED");
        log.setDescription(applicant.getFullName() + " joined the team as " + assignedRole);
        activityLogRepository.save(log);

        if (req.getRequestType() == RequestType.APPLICATION) {
            notificationService.createNotification(
                    applicant,
                    NotificationType.REQUEST_ACCEPTED,
                    "Application accepted!",
                    "Your application to join \"" + project.getTitle() + "\" was accepted! You have been assigned the role: " + assignedRole + ".",
                    project,
                    saved.getId(),
                    "/projects/" + project.getId() + "/workspace"
            );
        } else {
            notificationService.createNotification(
                    project.getOwner(),
                    NotificationType.MEMBER_JOINED,
                    "Invitation accepted",
                    applicant.getFullName() + " accepted your invitation and joined \"" + project.getTitle() + "\".",
                    project,
                    saved.getId(),
                    "/projects/" + project.getId() + "/workspace"
            );
        }

        return toDto(saved, matchingService.calculateMatch(applicant, project));
    }

    @Transactional
    public CollaborationRequestDto rejectRequest(Long requestId, Long actorId) {
        CollaborationRequest req = findRequest(requestId);
        Project project = req.getProject();
        User actor = findUser(actorId);

        if (req.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("Only pending requests can be rejected");
        }

        if (req.getRequestType() == RequestType.APPLICATION) {
            if (!project.getOwner().getId().equals(actorId)) {
                throw new ForbiddenException("Only the project owner can reject applications");
            }
        } else {
            if (!req.getApplicant().getId().equals(actorId)) {
                throw new ForbiddenException("Only the invited user can reject this invitation");
            }
        }

        req.setStatus(RequestStatus.REJECTED);
        req.setReviewedBy(actor);
        req.setReviewedAt(Instant.now());
        CollaborationRequest saved = requestRepository.save(req);

        if (req.getRequestType() == RequestType.APPLICATION) {
            notificationService.createNotification(
                    req.getApplicant(),
                    NotificationType.REQUEST_REJECTED,
                    "Application update",
                    "Your application for \"" + project.getTitle() + "\" was not accepted at this time.",
                    project,
                    saved.getId(),
                    "/projects/" + project.getId()
            );
        }

        return toDto(saved, matchingService.calculateMatch(req.getApplicant(), project));
    }

    @Transactional
    public CollaborationRequestDto withdrawRequest(Long requestId, Long actorId) {
        CollaborationRequest req = findRequest(requestId);
        if (req.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("Only pending requests can be withdrawn");
        }
        boolean canWithdraw = (req.getRequestType() == RequestType.APPLICATION && req.getApplicant().getId().equals(actorId))
                || (req.getRequestType() == RequestType.INVITATION && req.getProject().getOwner().getId().equals(actorId));
        if (!canWithdraw) {
            throw new ForbiddenException("You do not have permission to withdraw this request");
        }

        req.setStatus(RequestStatus.WITHDRAWN);
        req.setReviewedAt(Instant.now());
        CollaborationRequest saved = requestRepository.save(req);
        return toDto(saved, matchingService.calculateMatch(req.getApplicant(), req.getProject()));
    }

    public CollaborationRequestDto toDto(CollaborationRequest r, MatchExplanationDto match) {
        Project p = r.getProject();
        int memberCount = (int) projectMemberRepository.countByProjectId(p.getId());
        return new CollaborationRequestDto(
                r.getId(),
                p.getId(),
                p.getTitle(),
                p.getCategory(),
                p.getStatus(),
                p.getTeamSizeLimit(),
                memberCount,
                userMapper.toSummaryDto(r.getApplicant()),
                r.getRequestType(),
                r.getIntroduction(),
                r.getRelevantSkills(),
                r.getReasonForJoining(),
                r.getProposedContribution(),
                r.getMessage(),
                r.getProposedRole(),
                r.getStatus(),
                match,
                r.getCreatedAt(),
                r.getReviewedAt()
        );
    }

    private Project findProject(Long id) {
        return projectRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Project not found"));
    }

    private User findUser(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private CollaborationRequest findRequest(Long id) {
        return requestRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Collaboration request not found"));
    }
}
