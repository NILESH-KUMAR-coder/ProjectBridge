package com.projectbridge.dto.project;

import com.projectbridge.domain.enums.*;
import com.projectbridge.dto.user.UserSummaryDto;

import java.time.Instant;
import java.util.List;

public record ProjectCardDto(
        Long id,
        String title,
        String description,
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
        boolean isSaved,
        boolean isMember,
        RequestStatus myRequestStatus,
        MatchExplanationDto matchExplanation,
        Instant createdAt
) {}
