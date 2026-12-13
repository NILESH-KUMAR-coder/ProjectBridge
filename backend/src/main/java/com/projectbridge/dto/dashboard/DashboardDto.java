package com.projectbridge.dto.dashboard;

import com.projectbridge.dto.collaboration.CollaborationRequestDto;
import com.projectbridge.dto.collaboration.TeamSummaryDto;
import com.projectbridge.dto.project.ProjectCardDto;

import java.util.List;

public record DashboardDto(
        List<ProjectCardDto> recommendedProjects,
        List<ProjectCardDto> createdProjects,
        List<CollaborationRequestDto> pendingRequests,
        List<CollaborationRequestDto> acceptedInvitations,
        List<TeamSummaryDto> activeTeams,
        List<ProjectCardDto> recentlyViewedProjects,
        long unreadNotificationsCount
) {}
