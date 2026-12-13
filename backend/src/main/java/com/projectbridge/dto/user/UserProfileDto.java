package com.projectbridge.dto.user;

import com.projectbridge.domain.enums.*;
import java.time.Instant;
import java.util.List;

public record UserProfileDto(
        Long id,
        String email,
        String fullName,
        String headline,
        String bio,
        String avatarUrl,
        BackgroundType backgroundType,
        String educationOrBackground,
        String location,
        AvailabilityStatus availabilityStatus,
        ExperienceLevel experienceLevel,
        Integer weeklyAvailabilityHours,
        String preferredCollaborationRole,
        List<ProjectCategory> preferredCategories,
        List<String> interests,
        List<UserSkillDto> skills,
        String githubUrl,
        String linkedinUrl,
        String portfolioUrl,
        MatchingWeightsDto matchingWeights,
        Instant createdAt
) {}
