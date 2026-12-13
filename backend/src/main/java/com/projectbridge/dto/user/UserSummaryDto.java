package com.projectbridge.dto.user;

import com.projectbridge.domain.enums.AvailabilityStatus;
import com.projectbridge.domain.enums.BackgroundType;
import com.projectbridge.domain.enums.ExperienceLevel;

import java.util.List;

public record UserSummaryDto(
        Long id,
        String fullName,
        String headline,
        String avatarUrl,
        BackgroundType backgroundType,
        ExperienceLevel experienceLevel,
        AvailabilityStatus availabilityStatus,
        Integer weeklyAvailabilityHours,
        String preferredCollaborationRole,
        List<UserSkillDto> skills
) {}
