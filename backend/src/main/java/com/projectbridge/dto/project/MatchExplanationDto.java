package com.projectbridge.dto.project;

import com.projectbridge.domain.enums.ExperienceLevel;
import com.projectbridge.domain.enums.SkillPriority;
import com.projectbridge.dto.user.MatchingWeightsDto;

import java.util.List;

public record MatchExplanationDto(
        double overallScore,
        double skillScore,
        double interestScore,
        double experienceScore,
        double availabilityScore,
        MatchingWeightsDto weights,
        List<SkillMatchItemDto> matchingSkills,
        List<MissingSkillItemDto> missingSkills,
        List<String> sharedInterests,
        String experienceSummary,
        String availabilitySummary,
        String summaryText,
        boolean isProbability
) {
    public record SkillMatchItemDto(
            String skillName,
            ExperienceLevel userLevel,
            ExperienceLevel requiredLevel,
            boolean metRequirement
    ) {}

    public record MissingSkillItemDto(
            String skillName,
            ExperienceLevel requiredLevel,
            SkillPriority priority
    ) {}
}
