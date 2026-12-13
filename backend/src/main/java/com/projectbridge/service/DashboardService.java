package com.projectbridge.service;

import com.projectbridge.domain.entity.Project;
import com.projectbridge.domain.entity.User;
import com.projectbridge.domain.enums.RequestStatus;
import com.projectbridge.domain.enums.RequestType;
import com.projectbridge.dto.collaboration.CollaborationRequestDto;
import com.projectbridge.dto.collaboration.TeamSummaryDto;
import com.projectbridge.dto.dashboard.DashboardDto;
import com.projectbridge.dto.project.ProjectCardDto;
import com.projectbridge.exception.ResourceNotFoundException;
import com.projectbridge.repository.CollaborationRequestRepository;
import com.projectbridge.repository.ProjectViewRepository;
import com.projectbridge.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final ProjectService projectService;
    private final CollaborationService collaborationService;
    private final TeamService teamService;
    private final ProjectViewRepository projectViewRepository;
    private final CollaborationRequestRepository requestRepository;
    private final NotificationService notificationService;
    private final MatchingService matchingService;

    public DashboardService(
            UserRepository userRepository,
            ProjectService projectService,
            CollaborationService collaborationService,
            TeamService teamService,
            ProjectViewRepository projectViewRepository,
            CollaborationRequestRepository requestRepository,
            NotificationService notificationService,
            MatchingService matchingService
    ) {
        this.userRepository = userRepository;
        this.projectService = projectService;
        this.collaborationService = collaborationService;
        this.teamService = teamService;
        this.projectViewRepository = projectViewRepository;
        this.requestRepository = requestRepository;
        this.notificationService = notificationService;
        this.matchingService = matchingService;
    }

    @Transactional(readOnly = true)
    public DashboardDto getDashboard(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<ProjectCardDto> recommended = projectService.getRecommendedProjects(userId).stream()
                .limit(4)
                .toList();

        List<ProjectCardDto> created = projectService.getMyProjects(userId);

        List<CollaborationRequestDto> pendingIncoming = requestRepository
                .findByProjectOwnerIdAndStatusOrderByCreatedAtDesc(userId, RequestStatus.PENDING)
                .stream()
                .filter(r -> r.getRequestType() == RequestType.APPLICATION)
                .map(r -> collaborationService.toDto(r, matchingService.calculateMatch(r.getApplicant(), r.getProject())))
                .toList();

        List<CollaborationRequestDto> pendingOutgoing = requestRepository
                .findByApplicantIdOrderByCreatedAtDesc(userId)
                .stream()
                .filter(r -> r.getStatus() == RequestStatus.PENDING && r.getRequestType() == RequestType.APPLICATION)
                .map(r -> collaborationService.toDto(r, matchingService.calculateMatch(r.getApplicant(), r.getProject())))
                .toList();

        List<CollaborationRequestDto> pendingRequests = new ArrayList<>();
        pendingRequests.addAll(pendingIncoming);
        pendingRequests.addAll(pendingOutgoing);

        List<CollaborationRequestDto> acceptedInvitations = requestRepository
                .findByApplicantIdOrderByCreatedAtDesc(userId)
                .stream()
                .filter(r -> r.getStatus() == RequestStatus.ACCEPTED)
                .map(r -> collaborationService.toDto(r, matchingService.calculateMatch(r.getApplicant(), r.getProject())))
                .toList();

        List<TeamSummaryDto> activeTeams = teamService.getMyTeams(userId);

        List<ProjectCardDto> recentlyViewed = projectViewRepository.findTop6ByUserIdOrderByViewedAtDesc(userId)
                .stream()
                .map(pv -> projectService.toCardDto(pv.getProject(), user))
                .toList();

        long unreadNotifications = notificationService.countUnread(userId);

        return new DashboardDto(
                recommended,
                created,
                pendingRequests,
                acceptedInvitations,
                activeTeams,
                recentlyViewed,
                unreadNotifications
        );
    }
}
