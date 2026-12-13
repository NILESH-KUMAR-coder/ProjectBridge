package com.projectbridge;

import com.projectbridge.domain.entity.CollaborationRequest;
import com.projectbridge.domain.entity.Project;
import com.projectbridge.domain.entity.User;
import com.projectbridge.domain.enums.RequestStatus;
import com.projectbridge.domain.enums.RequestType;
import com.projectbridge.dto.collaboration.AcceptRequestDto;
import com.projectbridge.dto.collaboration.CreateCollaborationRequestDto;
import com.projectbridge.dto.project.MatchExplanationDto;
import com.projectbridge.dto.user.MatchingWeightsDto;
import com.projectbridge.exception.ConflictException;
import com.projectbridge.exception.ForbiddenException;
import com.projectbridge.repository.*;
import com.projectbridge.service.CollaborationService;
import com.projectbridge.service.MatchingService;
import com.projectbridge.service.NotificationService;
import com.projectbridge.service.UserMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CollaborationServiceTest {

    @Mock private CollaborationRequestRepository requestRepository;
    @Mock private ProjectRepository projectRepository;
    @Mock private UserRepository userRepository;
    @Mock private ProjectMemberRepository memberRepository;
    @Mock private ProjectActivityLogRepository activityLogRepository;
    @Mock private MatchingService matchingService;
    @Mock private NotificationService notificationService;

    private CollaborationService collaborationService;

    @BeforeEach
    void setUp() {
        collaborationService = new CollaborationService(
                requestRepository,
                projectRepository,
                userRepository,
                memberRepository,
                activityLogRepository,
                matchingService,
                notificationService,
                new UserMapper()
        );
    }

    @Test
    void rejectsDuplicatePendingApplication() {
        User owner = user(1L, "Owner");
        User applicant = user(2L, "Applicant");
        Project project = project(10L, owner, 4);

        when(projectRepository.findById(10L)).thenReturn(Optional.of(project));
        when(userRepository.findById(2L)).thenReturn(Optional.of(applicant));
        when(memberRepository.existsByProjectIdAndUserId(10L, 2L)).thenReturn(false);
        when(requestRepository.existsByProjectIdAndApplicantIdAndStatus(10L, 2L, RequestStatus.PENDING)).thenReturn(true);

        CreateCollaborationRequestDto dto = new CreateCollaborationRequestDto(
                "Intro", "Java", "Learning", "Backend", null, "Developer"
        );

        assertThatThrownBy(() -> collaborationService.submitApplication(10L, 2L, dto))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("already have a pending request");
    }

    @Test
    void enforcesTeamSizeLimitOnAccept() {
        User owner = user(1L, "Owner");
        User applicant = user(2L, "Applicant");
        Project project = project(10L, owner, 2);

        CollaborationRequest req = new CollaborationRequest();
        req.setId(50L);
        req.setProject(project);
        req.setApplicant(applicant);
        req.setRequestType(RequestType.APPLICATION);
        req.setStatus(RequestStatus.PENDING);

        when(requestRepository.findById(50L)).thenReturn(Optional.of(req));
        when(userRepository.findById(1L)).thenReturn(Optional.of(owner));
        when(memberRepository.existsByProjectIdAndUserId(10L, 2L)).thenReturn(false);
        when(memberRepository.countByProjectId(10L)).thenReturn(2L);

        assertThatThrownBy(() -> collaborationService.acceptRequest(50L, 1L, new AcceptRequestDto("Backend")))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("reached its limit");
    }

    @Test
    void forbidsNonOwnerFromAcceptingApplication() {
        User owner = user(1L, "Owner");
        User applicant = user(2L, "Applicant");
        User stranger = user(3L, "Stranger");
        Project project = project(10L, owner, 4);

        CollaborationRequest req = new CollaborationRequest();
        req.setId(50L);
        req.setProject(project);
        req.setApplicant(applicant);
        req.setRequestType(RequestType.APPLICATION);
        req.setStatus(RequestStatus.PENDING);

        when(requestRepository.findById(50L)).thenReturn(Optional.of(req));
        when(userRepository.findById(3L)).thenReturn(Optional.of(stranger));

        assertThatThrownBy(() -> collaborationService.acceptRequest(50L, 3L, null))
                .isInstanceOf(ForbiddenException.class)
                .hasMessageContaining("Only the project owner");
    }

    private User user(Long id, String name) {
        User u = new User();
        u.setId(id);
        u.setFullName(name);
        u.setEmail(name.toLowerCase() + "@example.com");
        return u;
    }

    private Project project(Long id, User owner, int limit) {
        Project p = new Project();
        p.setId(id);
        p.setOwner(owner);
        p.setTitle("Test Project");
        p.setTeamSizeLimit(limit);
        return p;
    }
}
