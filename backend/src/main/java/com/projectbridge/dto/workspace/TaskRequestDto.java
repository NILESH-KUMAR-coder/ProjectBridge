package com.projectbridge.dto.workspace;

import com.projectbridge.domain.enums.TaskPriority;
import com.projectbridge.domain.enums.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record TaskRequestDto(
        @NotBlank(message = "Task title is required")
        @Size(max = 200)
        String title,

        @Size(max = 3000)
        String description,

        TaskStatus status,
        TaskPriority priority,
        Long assigneeId,
        Long milestoneId,
        LocalDate dueDate
) {}
