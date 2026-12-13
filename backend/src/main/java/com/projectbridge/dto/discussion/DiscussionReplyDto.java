package com.projectbridge.dto.discussion;

import java.time.Instant;

public record DiscussionReplyDto(
        Long id,
        Long discussionId,
        Long authorId,
        String authorName,
        String authorAvatarUrl,
        String authorRole,
        String content,
        boolean canEdit,
        Instant createdAt,
        Instant updatedAt
) {}
