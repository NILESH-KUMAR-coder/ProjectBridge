package com.projectbridge.dto.auth;

import com.projectbridge.dto.user.UserProfileDto;

public record AuthResponse(
        String token,
        UserProfileDto user
) {}
