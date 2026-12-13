package com.projectbridge.service;

import com.projectbridge.domain.entity.*;
import com.projectbridge.domain.enums.AvailabilityStatus;
import com.projectbridge.domain.enums.ExperienceLevel;
import com.projectbridge.domain.enums.PreferredExperienceLevel;
import com.projectbridge.domain.enums.ProjectCategory;
import com.projectbridge.domain.enums.SkillPriority;
import com.projectbridge.dto.project.MatchExplanationDto;
import com.projectbridge.dto.project.MatchExplanationDto.MissingSkillItemDto;
import com.projectbridge.dto.project.MatchExplanationDto.SkillMatchItemDto;
import com.projectbridge.dto.user.MatchingWeightsDto;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class MatchingService {

    private final UserMapper userMapper;

    public MatchingService(UserMapper userMapper) {
        this.userMapper = userMapper;
    }

    public MatchExplanationDto calculateMatch(User user, Project project) {
        MatchingWeightsDto weights = resolveNormalizedWeights(user);

        // A. Skill compatibility (0 - 100)
        Map<Long, UserSkill> userSkillsById = user.getSkills().stream()
                .collect(Collectors.toMap(us -> us.getSkill().getId(), us -> us, (a, b) -> a));

        List<SkillMatchItemDto> matchingSkills = new ArrayList<>();
        List<MissingSkillItemDto> missingSkills = new ArrayList<>();

        double skillScore;
        List<ProjectRequiredSkill> requiredSkills = project.getRequiredSkills();
        if (requiredSkills.isEmpty()) {
            skillScore = 80.0;
        } else {
            double totalWeight = 0.0;
            double earnedWeight = 0.0;
            for (ProjectRequiredSkill req : requiredSkills) {
                double itemWeight = req.getPriority() == SkillPriority.NICE_TO_HAVE ? 0.5 : 1.0;
                totalWeight += itemWeight;

                UserSkill matched = userSkillsById.get(req.getSkill().getId());
                if (matched != null) {
                    int diff = matched.getExperienceLevel().getRank() - req.getMinimumExperience().getRank();
                    double factor;
                    boolean metRequirement = diff >= 0;
                    if (diff >= 0) {
                        factor = 1.0;
                    } else if (diff == -1) {
                        factor = 0.80;
                    } else {
                        factor = 0.65;
                    }
                    earnedWeight += itemWeight * factor;
                    matchingSkills.add(new SkillMatchItemDto(
                            req.getSkill().getName(),
                            matched.getExperienceLevel(),
                            req.getMinimumExperience(),
                            metRequirement
                    ));
                } else {
                    missingSkills.add(new MissingSkillItemDto(
                            req.getSkill().getName(),
                            req.getMinimumExperience(),
                            req.getPriority()
                    ));
                }
            }
            skillScore = totalWeight > 0 ? clamp((earnedWeight / totalWeight) * 100.0) : 80.0;
        }

        // B. Interest & Category compatibility (0 - 100)
        Set<String> userInterestsLower = user.getInterests().stream()
                .map(ui -> ui.getInterestName().trim().toLowerCase())
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toSet());
        List<ProjectCategory> preferredCategories = userMapper.parseCategories(user.getPreferredCategories());
        boolean categoryMatched = preferredCategories.contains(project.getCategory());

        List<String> sharedInterests = new ArrayList<>();
        for (ProjectInterest pi : project.getInterests()) {
            if (userInterestsLower.contains(pi.getInterestName().trim().toLowerCase())) {
                sharedInterests.add(pi.getInterestName());
            }
        }
        if (categoryMatched) {
            String catLabel = formatEnumLabel(project.getCategory().name());
            if (sharedInterests.stream().noneMatch(s -> s.equalsIgnoreCase(catLabel))) {
                sharedInterests.add(catLabel);
            }
        }

        double interestScore;
        if (!project.getInterests().isEmpty()) {
            long matchedProjectInterests = project.getInterests().stream()
                    .filter(pi -> userInterestsLower.contains(pi.getInterestName().trim().toLowerCase()))
                    .count();
            double overlapRatio = matchedProjectInterests / (double) project.getInterests().size();
            interestScore = clamp((overlapRatio * 80.0) + (categoryMatched ? 20.0 : 0.0));
        } else {
            interestScore = categoryMatched ? 85.0 : (!userInterestsLower.isEmpty() ? 45.0 : 30.0);
        }

        // C. Experience compatibility (0 - 100)
        double experienceScore;
        String experienceSummary;
        ExperienceLevel userExp = user.getExperienceLevel();
        PreferredExperienceLevel prefExp = project.getPreferredExperienceLevel();
        if (prefExp == PreferredExperienceLevel.ANY) {
            experienceScore = 100.0;
            experienceSummary = "Project welcomes collaborators of all experience levels (your level: "
                    + formatEnumLabel(userExp.name()) + ").";
        } else {
            int diff = userExp.getRank() - prefExp.getRank();
            if (diff == 0) {
                experienceScore = 100.0;
                experienceSummary = "Your " + formatEnumLabel(userExp.name()) + " level matches the preferred "
                        + formatEnumLabel(prefExp.name()) + " level.";
            } else if (diff == 1) {
                experienceScore = 90.0;
                experienceSummary = "Your " + formatEnumLabel(userExp.name()) + " level exceeds the preferred "
                        + formatEnumLabel(prefExp.name()) + " level.";
            } else if (diff >= 2) {
                experienceScore = 80.0;
                experienceSummary = "Your " + formatEnumLabel(userExp.name()) + " level is well above the preferred "
                        + formatEnumLabel(prefExp.name()) + " level.";
            } else if (diff == -1) {
                experienceScore = 65.0;
                experienceSummary = "Your " + formatEnumLabel(userExp.name()) + " level is one tier below the preferred "
                        + formatEnumLabel(prefExp.name()) + " level.";
            } else if (diff == -2) {
                experienceScore = 35.0;
                experienceSummary = "Your " + formatEnumLabel(userExp.name()) + " level is two tiers below the preferred "
                        + formatEnumLabel(prefExp.name()) + " level.";
            } else {
                experienceScore = 15.0;
                experienceSummary = "Your " + formatEnumLabel(userExp.name()) + " level is significantly below the preferred "
                        + formatEnumLabel(prefExp.name()) + " level.";
            }
        }

        // D. Availability compatibility (0 - 100)
        int userHours = user.getWeeklyAvailabilityHours() != null ? user.getWeeklyAvailabilityHours() : 0;
        int expectedHours = project.getWeeklyHoursExpected() != null ? Math.max(1, project.getWeeklyHoursExpected()) : 10;
        double ratioScore = Math.min(1.0, userHours / (double) expectedHours) * 100.0;
        AvailabilityStatus availStatus = user.getAvailabilityStatus();
        double availabilityScore;
        String availabilitySummary;

        if (availStatus == AvailabilityStatus.NOT_AVAILABLE) {
            availabilityScore = 0.0;
            availabilitySummary = "Your profile availability is currently set to Not Available.";
        } else if (availStatus == AvailabilityStatus.BUSY) {
            availabilityScore = Math.min(40.0, ratioScore * 0.5);
            availabilitySummary = "Your status is Busy (" + userHours + " hrs/wk vs " + expectedHours + " hrs/wk expected).";
        } else if (availStatus == AvailabilityStatus.OPEN_TO_OPPORTUNITIES) {
            availabilityScore = clamp(ratioScore * 0.95);
            availabilitySummary = "Open to opportunities with " + userHours + " hrs/wk against " + expectedHours + " hrs/wk expected.";
        } else {
            availabilityScore = clamp(ratioScore);
            availabilitySummary = userHours >= expectedHours
                    ? "Your " + userHours + " hrs/wk meets the project's " + expectedHours + " hrs/wk expectation."
                    : "Your " + userHours + " hrs/wk covers part of the project's " + expectedHours + " hrs/wk expectation.";
        }

        double overall = round1(
                (skillScore * weights.skillWeight())
                        + (interestScore * weights.interestWeight())
                        + (experienceScore * weights.experienceWeight())
                        + (availabilityScore * weights.availabilityWeight())
        );

        String summaryText = buildSummaryText(overall, matchingSkills, missingSkills, sharedInterests, requiredSkills.size());

        return new MatchExplanationDto(
                overall,
                round1(skillScore),
                round1(interestScore),
                round1(experienceScore),
                round1(availabilityScore),
                weights,
                matchingSkills,
                missingSkills,
                sharedInterests,
                experienceSummary,
                availabilitySummary,
                summaryText,
                false
        );
    }

    private MatchingWeightsDto resolveNormalizedWeights(User user) {
        double sw = user.getMatchWeightSkill() != null ? Math.max(0.0, user.getMatchWeightSkill()) : 0.50;
        double iw = user.getMatchWeightInterest() != null ? Math.max(0.0, user.getMatchWeightInterest()) : 0.20;
        double ew = user.getMatchWeightExperience() != null ? Math.max(0.0, user.getMatchWeightExperience()) : 0.20;
        double aw = user.getMatchWeightAvailability() != null ? Math.max(0.0, user.getMatchWeightAvailability()) : 0.10;
        double sum = sw + iw + ew + aw;
        if (sum <= 0) {
            return MatchingWeightsDto.defaults();
        }
        return new MatchingWeightsDto(
                round2(sw / sum),
                round2(iw / sum),
                round2(ew / sum),
                round2(aw / sum)
        );
    }

    private String buildSummaryText(
            double overall,
            List<SkillMatchItemDto> matchingSkills,
            List<MissingSkillItemDto> missingSkills,
            List<String> sharedInterests,
            int totalRequiredSkills
    ) {
        List<String> parts = new ArrayList<>();
        if (totalRequiredSkills == 0) {
            parts.add("No specific skills are locked for this project.");
        } else {
            parts.add("Matches " + matchingSkills.size() + " of " + totalRequiredSkills + " required skills");
        }
        if (!sharedInterests.isEmpty()) {
            parts.add("shares " + sharedInterests.size() + " interest area" + (sharedInterests.size() > 1 ? "s" : ""));
        }
        if (!missingSkills.isEmpty()) {
            String missingNames = missingSkills.stream()
                    .limit(3)
                    .map(MissingSkillItemDto::skillName)
                    .collect(Collectors.joining(", "));
            parts.add("missing: " + missingNames + (missingSkills.size() > 3 ? "…" : ""));
        }
        String joined = String.join("; ", parts);
        if (!joined.endsWith(".")) joined += ".";
        return "Compatibility score " + overall + "/100 (weighted criteria index, not a probability): " + joined;
    }

    private double clamp(double value) {
        return Math.max(0.0, Math.min(100.0, value));
    }

    private double round1(double value) {
        return Math.round(value * 10.0) / 10.0;
    }

    private double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private String formatEnumLabel(String name) {
        return Arrays.stream(name.toLowerCase().split("_"))
                .map(w -> w.isEmpty() ? w : Character.toUpperCase(w.charAt(0)) + w.substring(1))
                .collect(Collectors.joining(" "));
    }
}
