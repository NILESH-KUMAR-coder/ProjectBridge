package com.projectbridge.dto.user;

import com.projectbridge.domain.enums.ExperienceLevel;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AddUserSkillRequest(
        Long skillId,
        @Size(max = 100, message = "Skill name must not exceed 100 characters")
        String skillName,
        String skillCategory,
        @NotNull(message = "Experience level is required")
        ExperienceLevel experienceLevel,
        @Size(max = 500, message = "Description must not exceed 500 characters")
        String description
) {}
