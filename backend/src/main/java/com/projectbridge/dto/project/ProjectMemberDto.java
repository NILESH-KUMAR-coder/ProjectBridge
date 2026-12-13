package com.projectbridge.dto.project;

import com.projectbridge.domain.enums.AvailabilityStatus;
import com.projectbridge.domain.enums.ExperienceLevel;

import java.time.Instant;

public record ProjectMemberDto(
        Long id,
        Long userId,
        String fullName,
        String headline,
        String avatarUrl,
        String projectRole,
        boolean isOwner,
        ExperienceLevel experienceLevel,
        AvailabilityStatus availabilityStatus,
        Instant joinedAt
) {}
