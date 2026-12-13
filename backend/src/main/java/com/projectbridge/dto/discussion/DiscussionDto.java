package com.projectbridge.dto.discussion;

import java.time.Instant;
import java.util.List;

public record DiscussionDto(
        Long id,
        Long projectId,
        Long authorId,
        String authorName,
        String authorAvatarUrl,
        String authorHeadline,
        String authorRole,
        String title,
        String content,
        boolean isPinned,
        boolean isImportant,
        boolean canEdit,
        List<DiscussionReplyDto> replies,
        Instant createdAt,
        Instant updatedAt
) {}
