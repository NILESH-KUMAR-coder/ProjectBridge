package com.projectbridge.dto.notification;

import com.projectbridge.domain.enums.NotificationType;

import java.time.Instant;

public record NotificationDto(
        Long id,
        NotificationType type,
        String title,
        String message,
        Long relatedProjectId,
        Long relatedEntityId,
        String link,
        boolean isRead,
        Instant createdAt
) {}
