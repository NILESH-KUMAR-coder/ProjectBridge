package com.projectbridge.dto.notification;

import java.util.List;

public record NotificationsResponseDto(
        List<NotificationDto> items,
        long unreadCount
) {}
