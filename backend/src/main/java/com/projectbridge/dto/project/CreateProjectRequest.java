package com.projectbridge.dto.project;

import com.projectbridge.domain.enums.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

public record CreateProjectRequest(
        @NotBlank(message = "Project title is required")
        @Size(min = 3, max = 200, message = "Title must be between 3 and 200 characters")
        String title,

        @NotBlank(message = "Project description is required")
        @Size(min = 10, max = 5000, message = "Description must be between 10 and 5000 characters")
        String description,

        @NotBlank(message = "Problem statement is required")
        @Size(min = 10, max = 4000)
        String problemStatement,

        @NotBlank(message = "Proposed solution is required")
        @Size(min = 10, max = 4000)
        String proposedSolution,

        @NotNull(message = "Project category is required")
        ProjectCategory category,

        @NotNull(message = "Preferred experience level is required")
        PreferredExperienceLevel preferredExperienceLevel,

        @NotNull(message = "Team size limit is required")
        @Min(value = 2, message = "Team size limit must be at least 2 (including owner)")
        @Max(value = 25, message = "Team size limit cannot exceed 25")
        Integer teamSizeLimit,

        @NotBlank(message = "Expected duration is required")
        @Size(max = 80)
        String expectedDuration,

        @NotNull(message = "Project stage is required")
        ProjectStage stage,

        @NotNull(message = "Collaboration type is required")
        CollaborationType collaborationType,

        @Min(value = 1, message = "Weekly hours expected must be at least 1")
        @Max(value = 60, message = "Weekly hours expected cannot exceed 60")
        Integer weeklyHoursExpected,

        ProjectStatus status,

        @Valid
        List<RequiredSkillRequest> requiredSkills,

        List<String> interests
) {}
