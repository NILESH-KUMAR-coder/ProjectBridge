package com.projectbridge.dto.project;

import com.projectbridge.domain.enums.ExperienceLevel;
import com.projectbridge.domain.enums.SkillPriority;

public record RequiredSkillDto(
        Long id,
        Long skillId,
        String skillName,
        String skillCategory,
        ExperienceLevel minimumExperience,
        SkillPriority priority
) {}
