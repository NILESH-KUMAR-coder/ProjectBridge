package com.projectbridge.dto.collaboration;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateMemberRoleDto(
        @NotBlank(message = "Role is required")
        @Size(max = 100)
        String projectRole
) {}
