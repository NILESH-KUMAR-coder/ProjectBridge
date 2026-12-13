package com.projectbridge.dto.workspace;

public record ProjectProgressDto(
        long totalTasks,
        long completedTasks,
        long pendingTasks,
        long todoTasks,
        long inProgressTasks,
        long reviewTasks,
        long overdueTasks,
        double completionPercentage,
        long totalMilestones,
        long completedMilestones
) {}
