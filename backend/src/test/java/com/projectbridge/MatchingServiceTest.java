package com.projectbridge;

import com.projectbridge.domain.entity.*;
import com.projectbridge.domain.enums.*;
import com.projectbridge.dto.project.MatchExplanationDto;
import com.projectbridge.service.MatchingService;
import com.projectbridge.service.UserMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class MatchingServiceTest {

    private MatchingService matchingService;

    @BeforeEach
    void setUp() {
        matchingService = new MatchingService(new UserMapper());
    }

    @Test
    void calculatesWeightedScoreAndExplainabilityAccurately() {
        Skill java = skill(1L, "Java");
        Skill react = skill(2L, "React");
        Skill ml = skill(3L, "Machine Learning");

        User user = new User();
        user.setId(10L);
        user.setExperienceLevel(ExperienceLevel.INTERMEDIATE);
        user.setAvailabilityStatus(AvailabilityStatus.AVAILABLE);
        user.setWeeklyAvailabilityHours(10);
        user.setPreferredCategories("ARTIFICIAL_INTELLIGENCE");
        user.setMatchWeightSkill(0.50);
        user.setMatchWeightInterest(0.20);
        user.setMatchWeightExperience(0.20);
        user.setMatchWeightAvailability(0.10);

        UserSkill usJava = new UserSkill();
        usJava.setUser(user);
        usJava.setSkill(java);
        usJava.setExperienceLevel(ExperienceLevel.INTERMEDIATE);

        UserSkill usReact = new UserSkill();
        usReact.setUser(user);
        usReact.setSkill(react);
        usReact.setExperienceLevel(ExperienceLevel.INTERMEDIATE);

        user.setSkills(List.of(usJava, usReact));

        UserInterest ui = new UserInterest();
        ui.setUser(user);
        ui.setInterestName("FinTech");
        user.setInterests(List.of(ui));

        Project project = new Project();
        project.setId(20L);
        project.setCategory(ProjectCategory.ARTIFICIAL_INTELLIGENCE);
        project.setPreferredExperienceLevel(PreferredExperienceLevel.INTERMEDIATE);
        project.setWeeklyHoursExpected(10);

        ProjectRequiredSkill prsJava = reqSkill(project, java, ExperienceLevel.INTERMEDIATE, SkillPriority.REQUIRED);
        ProjectRequiredSkill prsReact = reqSkill(project, react, ExperienceLevel.INTERMEDIATE, SkillPriority.REQUIRED);
        ProjectRequiredSkill prsMl = reqSkill(project, ml, ExperienceLevel.INTERMEDIATE, SkillPriority.REQUIRED);
        project.setRequiredSkills(List.of(prsJava, prsReact, prsMl));

        ProjectInterest pi1 = new ProjectInterest();
        pi1.setProject(project);
        pi1.setInterestName("FinTech");
        ProjectInterest pi2 = new ProjectInterest();
        pi2.setProject(project);
        pi2.setInterestName("Personal Finance");
        project.setInterests(List.of(pi1, pi2));

        MatchExplanationDto result = matchingService.calculateMatch(user, project);

        // Skill: 2/3 matched at full level -> 66.7
        // Interest: 1/2 interests (40) + category match (20) -> 60.0
        // Experience: exact INTERMEDIATE -> 100.0
        // Availability: 10h / 10h AVAILABLE -> 100.0
        // Overall = 66.6667*0.5 + 60*0.2 + 100*0.2 + 100*0.1 = 33.333 + 12 + 20 + 10 = 75.3
        assertThat(result.skillScore()).isBetween(66.5, 66.8);
        assertThat(result.interestScore()).isEqualTo(60.0);
        assertThat(result.experienceScore()).isEqualTo(100.0);
        assertThat(result.availabilityScore()).isEqualTo(100.0);
        assertThat(result.overallScore()).isEqualTo(75.3);
        assertThat(result.isProbability()).isFalse();
        assertThat(result.matchingSkills()).extracting(MatchExplanationDto.SkillMatchItemDto::skillName)
                .containsExactlyInAnyOrder("Java", "React");
        assertThat(result.missingSkills()).extracting(MatchExplanationDto.MissingSkillItemDto::skillName)
                .containsExactly("Machine Learning");
        assertThat(result.sharedInterests()).contains("FinTech");
    }

    @Test
    void respectsCustomUserWeightsAndNotAvailableStatus() {
        Skill python = skill(2L, "Python");
        User user = new User();
        user.setExperienceLevel(ExperienceLevel.BEGINNER);
        user.setAvailabilityStatus(AvailabilityStatus.NOT_AVAILABLE);
        user.setWeeklyAvailabilityHours(0);
        user.setMatchWeightSkill(0.80);
        user.setMatchWeightInterest(0.10);
        user.setMatchWeightExperience(0.05);
        user.setMatchWeightAvailability(0.05);

        UserSkill usPython = new UserSkill();
        usPython.setUser(user);
        usPython.setSkill(python);
        usPython.setExperienceLevel(ExperienceLevel.EXPERT);
        user.setSkills(List.of(usPython));

        Project project = new Project();
        project.setCategory(ProjectCategory.RESEARCH);
        project.setPreferredExperienceLevel(PreferredExperienceLevel.EXPERT);
        project.setWeeklyHoursExpected(10);
        project.setRequiredSkills(List.of(reqSkill(project, python, ExperienceLevel.ADVANCED, SkillPriority.REQUIRED)));

        MatchExplanationDto result = matchingService.calculateMatch(user, project);

        assertThat(result.skillScore()).isEqualTo(100.0);
        assertThat(result.availabilityScore()).isEqualTo(0.0);
        assertThat(result.experienceScore()).isEqualTo(15.0);
        assertThat(result.overallScore()).isGreaterThan(80.0);
    }

    private Skill skill(Long id, String name) {
        Skill s = new Skill();
        s.setId(id);
        s.setName(name);
        s.setCategory("Tech");
        return s;
    }

    private ProjectRequiredSkill reqSkill(Project project, Skill skill, ExperienceLevel minExp, SkillPriority priority) {
        ProjectRequiredSkill prs = new ProjectRequiredSkill();
        prs.setProject(project);
        prs.setSkill(skill);
        prs.setMinimumExperience(minExp);
        prs.setPriority(priority);
        return prs;
    }
}
