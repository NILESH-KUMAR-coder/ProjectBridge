package com.projectbridge.dto.project;

import com.projectbridge.domain.enums.ExperienceLevel;
import com.projectbridge.domain.enums.SkillPriority;
import jakarta.validation.constraints.NotNull;

public record RequiredSkillRequest(
        Long skillId,
        String skillName,
        @NotNull(message = "Minimum experience is required")
        ExperienceLevel minimumExperience,
        SkillPriority priority
) {}
