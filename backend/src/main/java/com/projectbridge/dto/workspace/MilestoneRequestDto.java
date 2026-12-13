package com.projectbridge.dto.workspace;

import com.projectbridge.domain.enums.MilestoneStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record MilestoneRequestDto(
        @NotBlank(message = "Milestone title is required")
        @Size(max = 200)
        String title,

        @Size(max = 2000)
        String description,

        LocalDate dueDate,
        MilestoneStatus status,
        Integer sortOrder
) {}
