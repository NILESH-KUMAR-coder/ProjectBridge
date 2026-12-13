package com.projectbridge.dto.workspace;

import java.time.Instant;

public record ActivityLogDto(
        Long id,
        Long actorId,
        String actorName,
        String actorAvatarUrl,
        String actionType,
        String description,
        Instant createdAt
) {}
