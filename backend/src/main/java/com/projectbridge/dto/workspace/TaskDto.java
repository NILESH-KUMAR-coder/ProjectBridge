package com.projectbridge.dto.workspace;

import com.projectbridge.domain.enums.TaskPriority;
import com.projectbridge.domain.enums.TaskStatus;

import java.time.Instant;
import java.time.LocalDate;

public record TaskDto(
        Long id,
        Long projectId,
        Long milestoneId,
        String milestoneTitle,
        String title,
        String description,
        TaskStatus status,
        TaskPriority priority,
        Long assigneeId,
        String assigneeName,
        String assigneeAvatarUrl,
        Long createdById,
        String createdByName,
        LocalDate dueDate,
        boolean overdue,
        Instant completedAt,
        Instant createdAt,
        Instant updatedAt
) {}
