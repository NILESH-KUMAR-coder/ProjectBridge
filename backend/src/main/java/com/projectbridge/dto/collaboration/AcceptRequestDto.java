package com.projectbridge.dto.collaboration;

import jakarta.validation.constraints.Size;

public record AcceptRequestDto(
        @Size(max = 100)
        String assignedRole
) {}
