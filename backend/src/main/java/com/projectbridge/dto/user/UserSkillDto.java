package com.projectbridge.dto.user;

import com.projectbridge.domain.enums.ExperienceLevel;

public record UserSkillDto(
        Long id,
        Long skillId,
        String skillName,
        String skillCategory,
        ExperienceLevel experienceLevel,
        String description
) {}
