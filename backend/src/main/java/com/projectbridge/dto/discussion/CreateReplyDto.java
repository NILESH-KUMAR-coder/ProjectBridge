package com.projectbridge.dto.discussion;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateReplyDto(
        @NotBlank(message = "Reply content is required")
        @Size(max = 3000)
        String content
) {}
