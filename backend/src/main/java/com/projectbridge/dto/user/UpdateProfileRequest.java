package com.projectbridge.dto.user;

import com.projectbridge.domain.enums.*;
import jakarta.validation.constraints.*;
import java.util.List;

public record UpdateProfileRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 150)
        String fullName,

        @Size(max = 200)
        String headline,

        @Size(max = 2000)
        String bio,

        BackgroundType backgroundType,

        @Size(max = 500)
        String educationOrBackground,

        @Size(max = 150)
        String location,

        AvailabilityStatus availabilityStatus,

        ExperienceLevel experienceLevel,

        @Min(value = 1, message = "Weekly availability must be at least 1 hour")
        @Max(value = 80, message = "Weekly availability cannot exceed 80 hours")
        Integer weeklyAvailabilityHours,

        @Size(max = 100)
        String preferredCollaborationRole,

        List<ProjectCategory> preferredCategories,

        List<String> interests,

        @Size(max = 300)
        String githubUrl,

        @Size(max = 300)
        String linkedinUrl,

        @Size(max = 300)
        String portfolioUrl,

        MatchingWeightsDto matchingWeights
) {}
