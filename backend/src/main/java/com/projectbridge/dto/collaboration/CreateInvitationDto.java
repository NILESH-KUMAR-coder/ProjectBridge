package com.projectbridge.dto.collaboration;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateInvitationDto(
        @NotNull(message = "User ID is required")
        Long userId,

        @Size(max = 100)
        String proposedRole,

        @Size(max = 2000)
        String message
) {}
