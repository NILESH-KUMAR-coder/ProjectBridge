package com.projectbridge.dto.discussion;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateDiscussionDto(
        @NotBlank(message = "Discussion title is required")
        @Size(max = 200)
        String title,

        @NotBlank(message = "Message content is required")
        @Size(max = 5000)
        String content,

        boolean isImportant
) {}
