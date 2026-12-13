package com.projectbridge.dto.workspace;

import com.projectbridge.dto.project.ProjectDetailDto;
import com.projectbridge.dto.project.ProjectMemberDto;

import java.util.List;

public record WorkspaceDto(
        ProjectDetailDto project,
        List<ProjectMemberDto> members,
        List<MilestoneDto> milestones,
        List<TaskDto> tasks,
        ProjectProgressDto progress,
        List<ActivityLogDto> activityLogs
) {}
