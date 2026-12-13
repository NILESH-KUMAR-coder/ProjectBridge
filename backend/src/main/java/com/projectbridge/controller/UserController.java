package com.projectbridge.controller;

import com.projectbridge.dto.user.UpdateProfileRequest;
import com.projectbridge.dto.user.UserProfileDto;
import com.projectbridge.security.SecurityUtils;
import com.projectbridge.service.UserService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/users/me")
    public ResponseEntity<UserProfileDto> getMyProfile() {
        return ResponseEntity.ok(userService.getMyProfile(SecurityUtils.requireCurrentUserId()));
    }

    @PutMapping("/users/me")
    public ResponseEntity<UserProfileDto> updateMyProfile(@Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(userService.updateMyProfile(SecurityUtils.requireCurrentUserId(), request));
    }

    @PostMapping(value = "/users/me/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UserProfileDto> uploadAvatar(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(userService.uploadAvatar(SecurityUtils.requireCurrentUserId(), file));
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<UserProfileDto> getUserById(@PathVariable Long id) {
        Long viewerId = SecurityUtils.getCurrentUserId().orElse(null);
        return ResponseEntity.ok(userService.getUserProfile(id, viewerId));
    }

    @GetMapping("/uploads/avatars/{filename:.+}")
    public ResponseEntity<Resource> serveAvatar(@PathVariable String filename) {
        Resource resource = userService.loadAvatar(filename);
        MediaType mediaType = MediaType.IMAGE_PNG;
        String lower = filename.toLowerCase();
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
            mediaType = MediaType.IMAGE_JPEG;
        } else if (lower.endsWith(".webp")) {
            mediaType = MediaType.parseMediaType("image/webp");
        }
        return ResponseEntity.ok().contentType(mediaType).body(resource);
    }
}
