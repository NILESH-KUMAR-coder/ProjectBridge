package com.projectbridge.dto.collaboration;

import com.projectbridge.domain.enums.ProjectCategory;
import com.projectbridge.domain.enums.ProjectStatus;
import com.projectbridge.domain.enums.RequestStatus;
import com.projectbridge.domain.enums.RequestType;
import com.projectbridge.dto.project.MatchExplanationDto;
import com.projectbridge.dto.user.UserSummaryDto;

import java.time.Instant;

public record CollaborationRequestDto(
        Long id,
        Long projectId,
        String projectTitle,
        ProjectCategory projectCategory,
        ProjectStatus projectStatus,
        int teamSizeLimit,
        int currentMemberCount,
        UserSummaryDto applicant,
        RequestType requestType,
        String introduction,
        String relevantSkills,
        String reasonForJoining,
        String proposedContribution,
        String message,
        String proposedRole,
        RequestStatus status,
        MatchExplanationDto matchExplanation,
        Instant createdAt,
        Instant reviewedAt
) {}
