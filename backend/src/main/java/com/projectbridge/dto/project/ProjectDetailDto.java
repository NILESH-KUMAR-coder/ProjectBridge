package com.projectbridge.dto.project;

import com.projectbridge.domain.enums.*;
import com.projectbridge.dto.user.UserSummaryDto;

import java.time.Instant;
import java.util.List;

public record ProjectDetailDto(
        Long id,
        String title,
        String description,
        String problemStatement,
        String proposedSolution,
        ProjectCategory category,
        ProjectStage stage,
        CollaborationType collaborationType,
        ProjectStatus status,
        PreferredExperienceLevel preferredExperienceLevel,
        Integer teamSizeLimit,
        int currentMemberCount,
        String expectedDuration,
        Integer weeklyHoursExpected,
        UserSummaryDto owner,
        List<RequiredSkillDto> requiredSkills,
        List<String> interests,
        List<ProjectMemberDto> members,
        boolean isSaved,
        boolean isMember,
        boolean isOwner,
        RequestStatus myRequestStatus,
        MatchExplanationDto matchExplanation,
        Instant createdAt,
        Instant updatedAt
) {}
