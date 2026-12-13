package com.projectbridge.dto.workspace;

import com.projectbridge.domain.enums.MilestoneStatus;

import java.time.Instant;
import java.time.LocalDate;

public record MilestoneDto(
        Long id,
        Long projectId,
        String title,
        String description,
        LocalDate dueDate,
        MilestoneStatus status,
        Integer sortOrder,
        int totalTasks,
        int completedTasks,
        Instant createdAt
) {}
