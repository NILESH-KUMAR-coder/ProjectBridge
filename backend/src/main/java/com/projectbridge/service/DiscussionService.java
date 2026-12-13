package com.projectbridge.service;

import com.projectbridge.domain.entity.*;
import com.projectbridge.domain.enums.NotificationType;
import com.projectbridge.dto.discussion.*;
import com.projectbridge.exception.ForbiddenException;
import com.projectbridge.exception.ResourceNotFoundException;
import com.projectbridge.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DiscussionService {

    private final ProjectDiscussionRepository discussionRepository;
    private final DiscussionReplyRepository replyRepository;
    private final ProjectMemberRepository memberRepository;
    private final ProjectActivityLogRepository activityLogRepository;
    private final UserRepository userRepository;
    private final WorkspaceService workspaceService;
    private final NotificationService notificationService;

    public DiscussionService(
            ProjectDiscussionRepository discussionRepository,
            DiscussionReplyRepository replyRepository,
            ProjectMemberRepository memberRepository,
            ProjectActivityLogRepository activityLogRepository,
            UserRepository userRepository,
            WorkspaceService workspaceService,
            NotificationService notificationService
    ) {
        this.discussionRepository = discussionRepository;
        this.replyRepository = replyRepository;
        this.memberRepository = memberRepository;
        this.activityLogRepository = activityLogRepository;
        this.userRepository = userRepository;
        this.workspaceService = workspaceService;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public List<DiscussionDto> listDiscussions(Long projectId, Long userId) {
        workspaceService.requireProjectAndMembership(projectId, userId);
        Map<Long, String> rolesByUser = getRoleMap(projectId);
        return discussionRepository.findByProjectIdOrderByIsPinnedDescCreatedAtDesc(projectId).stream()
                .map(d -> toDto(d, userId, rolesByUser))
                .toList();
    }

    @Transactional
    public DiscussionDto createDiscussion(Long projectId, Long authorId, CreateDiscussionDto dto) {
        Project project = workspaceService.requireProjectAndMembership(projectId, authorId);
        User author = findUser(authorId);

        ProjectDiscussion discussion = new ProjectDiscussion();
        discussion.setProject(project);
        discussion.setAuthor(author);
        discussion.setTitle(dto.title().trim());
        discussion.setContent(dto.content().trim());
        discussion.setIsImportant(dto.isImportant());
        discussion.setIsPinned(dto.isImportant());

        ProjectDiscussion saved = discussionRepository.save(discussion);

        ProjectActivityLog log = new ProjectActivityLog();
        log.setProject(project);
        log.setActor(author);
        log.setActionType("DISCUSSION_POSTED");
        log.setDescription(author.getFullName() + " posted \"" + saved.getTitle() + "\"");
        activityLogRepository.save(log);

        if (dto.isImportant()) {
            List<ProjectMember> members = memberRepository.findByProjectIdOrderByIsOwnerDescJoinedAtAsc(projectId);
            for (ProjectMember m : members) {
                if (!m.getUser().getId().equals(authorId)) {
                    notificationService.createNotification(
                            m.getUser(),
                            NotificationType.TEAM_UPDATE,
                            "Important team update in " + project.getTitle(),
                            author.getFullName() + ": " + saved.getTitle(),
                            project,
                            saved.getId(),
                            "/projects/" + projectId + "/discussions"
                    );
                }
            }
        }

        return toDto(saved, authorId, getRoleMap(projectId));
    }

    @Transactional
    public DiscussionDto updateDiscussion(Long discussionId, Long actorId, CreateDiscussionDto dto) {
        ProjectDiscussion discussion = discussionRepository.findById(discussionId)
                .orElseThrow(() -> new ResourceNotFoundException("Discussion not found"));
        workspaceService.requireProjectAndMembership(discussion.getProject().getId(), actorId);
        if (!discussion.getAuthor().getId().equals(actorId)) {
            throw new ForbiddenException("You can only edit your own discussion posts");
        }
        discussion.setTitle(dto.title().trim());
        discussion.setContent(dto.content().trim());
        discussion.setIsImportant(dto.isImportant());
        ProjectDiscussion saved = discussionRepository.save(discussion);
        return toDto(saved, actorId, getRoleMap(discussion.getProject().getId()));
    }

    @Transactional
    public void deleteDiscussion(Long discussionId, Long actorId) {
        ProjectDiscussion discussion = discussionRepository.findById(discussionId)
                .orElseThrow(() -> new ResourceNotFoundException("Discussion not found"));
        workspaceService.requireProjectAndMembership(discussion.getProject().getId(), actorId);
        if (!discussion.getAuthor().getId().equals(actorId)) {
            throw new ForbiddenException("You can only delete your own discussion posts");
        }
        discussionRepository.delete(discussion);
    }

    @Transactional
    public DiscussionReplyDto addReply(Long discussionId, Long authorId, CreateReplyDto dto) {
        ProjectDiscussion discussion = discussionRepository.findById(discussionId)
                .orElseThrow(() -> new ResourceNotFoundException("Discussion not found"));
        Long projectId = discussion.getProject().getId();
        workspaceService.requireProjectAndMembership(projectId, authorId);
        User author = findUser(authorId);

        DiscussionReply reply = new DiscussionReply();
        reply.setDiscussion(discussion);
        reply.setAuthor(author);
        reply.setContent(dto.content().trim());
        DiscussionReply saved = replyRepository.save(reply);

        if (!discussion.getAuthor().getId().equals(authorId)) {
            notificationService.createNotification(
                    discussion.getAuthor(),
                    NotificationType.TEAM_UPDATE,
                    "New reply in " + discussion.getProject().getTitle(),
                    author.getFullName() + " replied to \"" + discussion.getTitle() + "\"",
                    discussion.getProject(),
                    discussion.getId(),
                    "/projects/" + projectId + "/discussions"
            );
        }

        Map<Long, String> roleMap = getRoleMap(projectId);
        return toReplyDto(saved, authorId, roleMap);
    }

    @Transactional
    public DiscussionReplyDto updateReply(Long replyId, Long actorId, CreateReplyDto dto) {
        DiscussionReply reply = replyRepository.findById(replyId)
                .orElseThrow(() -> new ResourceNotFoundException("Reply not found"));
        Long projectId = reply.getDiscussion().getProject().getId();
        workspaceService.requireProjectAndMembership(projectId, actorId);
        if (!reply.getAuthor().getId().equals(actorId)) {
            throw new ForbiddenException("You can only edit your own replies");
        }
        reply.setContent(dto.content().trim());
        DiscussionReply saved = replyRepository.save(reply);
        return toReplyDto(saved, actorId, getRoleMap(projectId));
    }

    @Transactional
    public void deleteReply(Long replyId, Long actorId) {
        DiscussionReply reply = replyRepository.findById(replyId)
                .orElseThrow(() -> new ResourceNotFoundException("Reply not found"));
        workspaceService.requireProjectAndMembership(reply.getDiscussion().getProject().getId(), actorId);
        if (!reply.getAuthor().getId().equals(actorId)) {
            throw new ForbiddenException("You can only delete your own replies");
        }
        replyRepository.delete(reply);
    }

    private Map<Long, String> getRoleMap(Long projectId) {
        return memberRepository.findByProjectIdOrderByIsOwnerDescJoinedAtAsc(projectId).stream()
                .collect(Collectors.toMap(pm -> pm.getUser().getId(), ProjectMember::getProjectRole, (a, b) -> a));
    }

    private DiscussionDto toDto(ProjectDiscussion d, Long viewerId, Map<Long, String> rolesByUser) {
        List<DiscussionReplyDto> replies = d.getReplies().stream()
                .map(r -> toReplyDto(r, viewerId, rolesByUser))
                .toList();
        return new DiscussionDto(
                d.getId(),
                d.getProject().getId(),
                d.getAuthor().getId(),
                d.getAuthor().getFullName(),
                d.getAuthor().getAvatarUrl(),
                d.getAuthor().getHeadline(),
                rolesByUser.getOrDefault(d.getAuthor().getId(), "Team Member"),
                d.getTitle(),
                d.getContent(),
                Boolean.TRUE.equals(d.getIsPinned()),
                Boolean.TRUE.equals(d.getIsImportant()),
                d.getAuthor().getId().equals(viewerId),
                replies,
                d.getCreatedAt(),
                d.getUpdatedAt()
        );
    }

    private DiscussionReplyDto toReplyDto(DiscussionReply r, Long viewerId, Map<Long, String> rolesByUser) {
        return new DiscussionReplyDto(
                r.getId(),
                r.getDiscussion().getId(),
                r.getAuthor().getId(),
                r.getAuthor().getFullName(),
                r.getAuthor().getAvatarUrl(),
                rolesByUser.getOrDefault(r.getAuthor().getId(), "Team Member"),
                r.getContent(),
                r.getAuthor().getId().equals(viewerId),
                r.getCreatedAt(),
                r.getUpdatedAt()
        );
    }

    private User findUser(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
