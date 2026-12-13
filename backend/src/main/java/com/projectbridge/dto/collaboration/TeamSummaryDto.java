package com.projectbridge.dto.collaboration;

import com.projectbridge.domain.enums.ProjectCategory;
import com.projectbridge.domain.enums.ProjectStage;
import com.projectbridge.domain.enums.ProjectStatus;
import com.projectbridge.dto.project.ProjectMemberDto;

import java.time.Instant;
import java.util.List;

public record TeamSummaryDto(
        Long projectId,
        String projectTitle,
        ProjectCategory category,
        ProjectStage stage,
        ProjectStatus status,
        String myRole,
        boolean isOwner,
        int teamSizeLimit,
        int memberCount,
        int totalTasks,
        int completedTasks,
        double completionPercentage,
        List<ProjectMemberDto> members,
        Instant joinedAt
) {}
