package com.projectbridge.service;

import com.projectbridge.domain.entity.*;
import com.projectbridge.domain.enums.*;
import com.projectbridge.dto.common.PageResponse;
import com.projectbridge.dto.project.*;
import com.projectbridge.dto.user.AddUserSkillRequest;
import com.projectbridge.exception.BadRequestException;
import com.projectbridge.exception.ForbiddenException;
import com.projectbridge.exception.ResourceNotFoundException;
import com.projectbridge.repository.*;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final SavedProjectRepository savedProjectRepository;
    private final ProjectViewRepository projectViewRepository;
    private final CollaborationRequestRepository collaborationRequestRepository;
    private final ProjectActivityLogRepository activityLogRepository;
    private final SkillService skillService;
    private final MatchingService matchingService;
    private final UserMapper userMapper;

    public ProjectService(
            ProjectRepository projectRepository,
            UserRepository userRepository,
            ProjectMemberRepository projectMemberRepository,
            SavedProjectRepository savedProjectRepository,
            ProjectViewRepository projectViewRepository,
            CollaborationRequestRepository collaborationRequestRepository,
            ProjectActivityLogRepository activityLogRepository,
            SkillService skillService,
            MatchingService matchingService,
            UserMapper userMapper
    ) {
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.projectMemberRepository = projectMemberRepository;
        this.savedProjectRepository = savedProjectRepository;
        this.projectViewRepository = projectViewRepository;
        this.collaborationRequestRepository = collaborationRequestRepository;
        this.activityLogRepository = activityLogRepository;
        this.skillService = skillService;
        this.matchingService = matchingService;
        this.userMapper = userMapper;
    }

    @Transactional
    public ProjectDetailDto createProject(Long ownerId, CreateProjectRequest req) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Project project = new Project();
        project.setOwner(owner);
        applyProjectFields(project, req);

        Project saved = projectRepository.save(project);

        ProjectMember ownerMember = new ProjectMember();
        ownerMember.setProject(saved);
        ownerMember.setUser(owner);
        ownerMember.setProjectRole("Project Owner");
        ownerMember.setIsOwner(true);
        projectMemberRepository.save(ownerMember);
        saved.getMembers().add(ownerMember);

        logActivity(saved, owner, "PROJECT_CREATED", owner.getFullName() + " created project \"" + saved.getTitle() + "\"");

        return toDetailDto(saved, owner);
    }

    @Transactional
    public ProjectDetailDto updateProject(Long projectId, Long actorId, CreateProjectRequest req) {
        Project project = findProject(projectId);
        if (!project.getOwner().getId().equals(actorId)) {
            throw new ForbiddenException("Only the project owner can edit this project");
        }

        long memberCount = projectMemberRepository.countByProjectId(projectId);
        if (req.teamSizeLimit() < memberCount) {
            throw new BadRequestException("Team size limit cannot be smaller than the current team size (" + memberCount + ")");
        }

        applyProjectFields(project, req);
        Project saved = projectRepository.save(project);
        logActivity(saved, project.getOwner(), "PROJECT_UPDATED", project.getOwner().getFullName() + " updated project details");

        return toDetailDto(saved, project.getOwner());
    }

    @Transactional
    public void deleteProject(Long projectId, Long actorId) {
        Project project = findProject(projectId);
        if (!project.getOwner().getId().equals(actorId)) {
            throw new ForbiddenException("Only the project owner can delete this project");
        }
        projectRepository.delete(project);
    }

    @Transactional
    public ProjectDetailDto getProjectDetail(Long projectId, Long viewerId) {
        Project project = findProject(projectId);
        User viewer = viewerId != null ? userRepository.findById(viewerId).orElse(null) : null;

        if (viewer != null) {
            ProjectView view = projectViewRepository.findByUserIdAndProjectId(viewer.getId(), projectId)
                    .orElseGet(() -> {
                        ProjectView pv = new ProjectView();
                        pv.setUser(viewer);
                        pv.setProject(project);
                        return pv;
                    });
            view.setViewedAt(Instant.now());
            projectViewRepository.save(view);
        }

        return toDetailDto(project, viewer);
    }

    @Transactional(readOnly = true)
    public PageResponse<ProjectCardDto> discoverProjects(
            Long viewerId,
            String search,
            ProjectCategory category,
            String skill,
            ProjectStage stage,
            CollaborationType collaborationType,
            ProjectStatus status,
            String sort,
            int page,
            int size
    ) {
        User viewer = viewerId != null ? userRepository.findById(viewerId).orElse(null) : null;
        Specification<Project> spec = buildFilterSpec(search, category, skill, stage, collaborationType, status);

        if ("relevance".equalsIgnoreCase(sort) && viewer != null) {
            List<Project> allMatches = projectRepository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"));
            List<ProjectCardDto> scored = allMatches.stream()
                    .map(p -> toCardDto(p, viewer))
                    .sorted(Comparator.comparingDouble((ProjectCardDto dto) ->
                            dto.matchExplanation() != null ? dto.matchExplanation().overallScore() : 0.0)
                            .reversed()
                            .thenComparing(ProjectCardDto::createdAt, Comparator.reverseOrder()))
                    .toList();

            int start = Math.min(page * size, scored.size());
            int end = Math.min(start + size, scored.size());
            List<ProjectCardDto> slice = scored.subList(start, end);
            Page<ProjectCardDto> paged = new PageImpl<>(slice, PageRequest.of(page, size), scored.size());
            return PageResponse.from(paged);
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Project> projectPage = projectRepository.findAll(spec, pageable);
        Page<ProjectCardDto> dtoPage = projectPage.map(p -> toCardDto(p, viewer));
        return PageResponse.from(dtoPage);
    }

    @Transactional(readOnly = true)
    public List<ProjectCardDto> getRecommendedProjects(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Project> candidates = projectRepository.findByStatusInOrderByCreatedAtDesc(
                List.of(ProjectStatus.OPEN, ProjectStatus.TEAM_FORMING, ProjectStatus.IN_PROGRESS)
        );

        return candidates.stream()
                .filter(p -> !p.getOwner().getId().equals(userId))
                .filter(p -> !projectMemberRepository.existsByProjectIdAndUserId(p.getId(), userId))
                .map(p -> toCardDto(p, user))
                .sorted(Comparator.comparingDouble((ProjectCardDto dto) ->
                        dto.matchExplanation() != null ? dto.matchExplanation().overallScore() : 0.0)
                        .reversed())
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProjectCardDto> getMyProjects(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return projectRepository.findByOwnerIdOrderByCreatedAtDesc(userId).stream()
                .map(p -> toCardDto(p, user))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProjectCardDto> getSavedProjects(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return savedProjectRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(sp -> toCardDto(sp.getProject(), user))
                .toList();
    }

    @Transactional
    public void saveProject(Long userId, Long projectId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Project project = findProject(projectId);
        if (!savedProjectRepository.existsByUserIdAndProjectId(userId, projectId)) {
            SavedProject sp = new SavedProject();
            sp.setUser(user);
            sp.setProject(project);
            savedProjectRepository.save(sp);
        }
    }

    @Transactional
    public void unsaveProject(Long userId, Long projectId) {
        savedProjectRepository.deleteByUserIdAndProjectId(userId, projectId);
    }

    public ProjectCardDto toCardDto(Project p, User viewer) {
        List<RequiredSkillDto> requiredSkills = p.getRequiredSkills().stream()
                .map(rs -> new RequiredSkillDto(
                        rs.getId(),
                        rs.getSkill().getId(),
                        rs.getSkill().getName(),
                        rs.getSkill().getCategory(),
                        rs.getMinimumExperience(),
                        rs.getPriority()
                ))
                .toList();
        List<String> interests = p.getInterests().stream()
                .map(ProjectInterest::getInterestName)
                .toList();

        int memberCount = (int) projectMemberRepository.countByProjectId(p.getId());
        boolean isSaved = viewer != null && savedProjectRepository.existsByUserIdAndProjectId(viewer.getId(), p.getId());
        boolean isMember = viewer != null && projectMemberRepository.existsByProjectIdAndUserId(p.getId(), viewer.getId());
        RequestStatus myReqStatus = viewer != null
                ? collaborationRequestRepository.findTopByProjectIdAndApplicantIdOrderByCreatedAtDesc(p.getId(), viewer.getId())
                        .map(CollaborationRequest::getStatus)
                        .orElse(null)
                : null;
        MatchExplanationDto matchExplanation = viewer != null ? matchingService.calculateMatch(viewer, p) : null;

        return new ProjectCardDto(
                p.getId(),
                p.getTitle(),
                p.getDescription(),
                p.getCategory(),
                p.getStage(),
                p.getCollaborationType(),
                p.getStatus(),
                p.getPreferredExperienceLevel(),
                p.getTeamSizeLimit(),
                memberCount,
                p.getExpectedDuration(),
                p.getWeeklyHoursExpected(),
                userMapper.toSummaryDto(p.getOwner()),
                requiredSkills,
                interests,
                isSaved,
                isMember,
                myReqStatus,
                matchExplanation,
                p.getCreatedAt()
        );
    }

    public ProjectDetailDto toDetailDto(Project p, User viewer) {
        ProjectCardDto card = toCardDto(p, viewer);
        List<ProjectMemberDto> members = projectMemberRepository.findByProjectIdOrderByIsOwnerDescJoinedAtAsc(p.getId())
                .stream()
                .map(pm -> new ProjectMemberDto(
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
                ))
                .toList();

        boolean isOwner = viewer != null && p.getOwner().getId().equals(viewer.getId());

        return new ProjectDetailDto(
                card.id(),
                card.title(),
                card.description(),
                p.getProblemStatement(),
                p.getProposedSolution(),
                card.category(),
                card.stage(),
                card.collaborationType(),
                card.status(),
                card.preferredExperienceLevel(),
                card.teamSizeLimit(),
                card.currentMemberCount(),
                card.expectedDuration(),
                card.weeklyHoursExpected(),
                card.owner(),
                card.requiredSkills(),
                card.interests(),
                members,
                card.isSaved(),
                card.isMember(),
                isOwner,
                card.myRequestStatus(),
                card.matchExplanation(),
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }

    private void applyProjectFields(Project project, CreateProjectRequest req) {
        project.setTitle(req.title().trim());
        project.setDescription(req.description().trim());
        project.setProblemStatement(req.problemStatement().trim());
        project.setProposedSolution(req.proposedSolution().trim());
        project.setCategory(req.category());
        project.setPreferredExperienceLevel(req.preferredExperienceLevel());
        project.setTeamSizeLimit(req.teamSizeLimit());
        project.setExpectedDuration(req.expectedDuration().trim());
        project.setStage(req.stage());
        project.setCollaborationType(req.collaborationType());
        project.setWeeklyHoursExpected(req.weeklyHoursExpected() != null ? req.weeklyHoursExpected() : 10);
        if (req.status() != null) {
            project.setStatus(req.status());
        } else if (project.getStatus() == null) {
            project.setStatus(ProjectStatus.OPEN);
        }

        project.getRequiredSkills().clear();
        if (req.requiredSkills() != null) {
            Set<Long> seenSkillIds = new HashSet<>();
            for (RequiredSkillRequest rsr : req.requiredSkills()) {
                Skill skill = skillService.resolveOrCreateSkill(new AddUserSkillRequest(
                        rsr.skillId(),
                        rsr.skillName(),
                        null,
                        rsr.minimumExperience(),
                        null
                ));
                if (seenSkillIds.add(skill.getId())) {
                    ProjectRequiredSkill prs = new ProjectRequiredSkill();
                    prs.setProject(project);
                    prs.setSkill(skill);
                    prs.setMinimumExperience(rsr.minimumExperience());
                    prs.setPriority(rsr.priority() != null ? rsr.priority() : SkillPriority.REQUIRED);
                    project.getRequiredSkills().add(prs);
                }
            }
        }

        project.getInterests().clear();
        if (req.interests() != null) {
            Set<String> seenInterests = new HashSet<>();
            for (String raw : req.interests()) {
                if (raw == null) continue;
                String cleaned = raw.trim();
                if (!cleaned.isEmpty() && seenInterests.add(cleaned.toLowerCase())) {
                    ProjectInterest pi = new ProjectInterest();
                    pi.setProject(project);
                    pi.setInterestName(cleaned);
                    project.getInterests().add(pi);
                }
            }
        }
    }

    private Specification<Project> buildFilterSpec(
            String search,
            ProjectCategory category,
            String skill,
            ProjectStage stage,
            CollaborationType collaborationType,
            ProjectStatus status
    ) {
        return (root, query, cb) -> {
            query.distinct(true);
            List<Predicate> predicates = new ArrayList<>();

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern),
                        cb.like(cb.lower(root.get("problemStatement")), pattern)
                ));
            }
            if (category != null) {
                predicates.add(cb.equal(root.get("category"), category));
            }
            if (stage != null) {
                predicates.add(cb.equal(root.get("stage"), stage));
            }
            if (collaborationType != null) {
                predicates.add(cb.equal(root.get("collaborationType"), collaborationType));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (skill != null && !skill.isBlank()) {
                Join<Project, ProjectRequiredSkill> reqJoin = root.join("requiredSkills", JoinType.INNER);
                Join<ProjectRequiredSkill, Skill> skillJoin = reqJoin.join("skill", JoinType.INNER);
                predicates.add(cb.like(cb.lower(skillJoin.get("name")), "%" + skill.trim().toLowerCase() + "%"));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    private Project findProject(Long projectId) {
        return projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
    }

    private void logActivity(Project project, User actor, String type, String description) {
        ProjectActivityLog log = new ProjectActivityLog();
        log.setProject(project);
        log.setActor(actor);
        log.setActionType(type);
        log.setDescription(description);
        activityLogRepository.save(log);
    }
}
