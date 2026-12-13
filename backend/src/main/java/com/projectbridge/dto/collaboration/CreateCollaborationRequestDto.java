package com.projectbridge.dto.collaboration;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateCollaborationRequestDto(
        @NotBlank(message = "Short introduction is required")
        @Size(max = 2000)
        String introduction,

        @NotBlank(message = "Relevant skills are required")
        @Size(max = 500)
        String relevantSkills,

        @NotBlank(message = "Reason for joining is required")
        @Size(max = 2000)
        String reasonForJoining,

        @NotBlank(message = "Proposed contribution is required")
        @Size(max = 2000)
        String proposedContribution,

        @Size(max = 2000)
        String message,

        @Size(max = 100)
        String proposedRole
) {}
