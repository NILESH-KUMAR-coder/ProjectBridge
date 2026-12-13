package com.projectbridge.controller;

import com.projectbridge.dto.notification.NotificationDto;
import com.projectbridge.dto.notification.NotificationsResponseDto;
import com.projectbridge.security.SecurityUtils;
import com.projectbridge.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<NotificationsResponseDto> getMyNotifications() {
        return ResponseEntity.ok(notificationService.getMyNotifications(SecurityUtils.requireCurrentUserId()));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<NotificationDto> markAsRead(@PathVariable Long id) {
        return ResponseEntity.ok(notificationService.markAsRead(id, SecurityUtils.requireCurrentUserId()));
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead() {
        notificationService.markAllAsRead(SecurityUtils.requireCurrentUserId());
        return ResponseEntity.noContent().build();
    }
}
