package com.projectbridge.service;

import com.projectbridge.domain.entity.User;
import com.projectbridge.domain.entity.UserInterest;
import com.projectbridge.domain.entity.UserSkill;
import com.projectbridge.domain.enums.ProjectCategory;
import com.projectbridge.dto.user.*;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class UserMapper {

    public UserProfileDto toProfileDto(User user, boolean includePrivateFields) {
        List<ProjectCategory> categories = parseCategories(user.getPreferredCategories());
        List<String> interests = user.getInterests().stream()
                .map(UserInterest::getInterestName)
                .sorted()
                .toList();
        List<UserSkillDto> skills = user.getSkills().stream()
                .map(this::toUserSkillDto)
                .toList();

        return new UserProfileDto(
                user.getId(),
                includePrivateFields ? user.getEmail() : null,
                user.getFullName(),
                user.getHeadline(),
                user.getBio(),
                user.getAvatarUrl(),
                user.getBackgroundType(),
                user.getEducationOrBackground(),
                user.getLocation(),
                user.getAvailabilityStatus(),
                user.getExperienceLevel(),
                user.getWeeklyAvailabilityHours(),
                user.getPreferredCollaborationRole(),
                categories,
                interests,
                skills,
                user.getGithubUrl(),
                user.getLinkedinUrl(),
                user.getPortfolioUrl(),
                new MatchingWeightsDto(
                        user.getMatchWeightSkill(),
                        user.getMatchWeightInterest(),
                        user.getMatchWeightExperience(),
                        user.getMatchWeightAvailability()
                ),
                user.getCreatedAt()
        );
    }

    public UserSummaryDto toSummaryDto(User user) {
        List<UserSkillDto> skills = user.getSkills().stream()
                .map(this::toUserSkillDto)
                .toList();
        return new UserSummaryDto(
                user.getId(),
                user.getFullName(),
                user.getHeadline(),
                user.getAvatarUrl(),
                user.getBackgroundType(),
                user.getExperienceLevel(),
                user.getAvailabilityStatus(),
                user.getWeeklyAvailabilityHours(),
                user.getPreferredCollaborationRole(),
                skills
        );
    }

    public UserSkillDto toUserSkillDto(UserSkill us) {
        return new UserSkillDto(
                us.getId(),
                us.getSkill().getId(),
                us.getSkill().getName(),
                us.getSkill().getCategory(),
                us.getExperienceLevel(),
                us.getDescription()
        );
    }

    public List<ProjectCategory> parseCategories(String csv) {
        if (csv == null || csv.isBlank()) {
            return List.of();
        }
        return Arrays.stream(csv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(s -> {
                    try {
                        return ProjectCategory.valueOf(s);
                    } catch (IllegalArgumentException e) {
                        return null;
                    }
                })
                .filter(java.util.Objects::nonNull)
                .distinct()
                .toList();
    }
}
