package com.projectbridge.controller;

import com.projectbridge.dto.collaboration.*;
import com.projectbridge.security.SecurityUtils;
import com.projectbridge.service.CollaborationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class CollaborationController {

    private final CollaborationService collaborationService;

    public CollaborationController(CollaborationService collaborationService) {
        this.collaborationService = collaborationService;
    }

    @PostMapping("/projects/{id}/requests")
    public ResponseEntity<CollaborationRequestDto> submitApplication(
            @PathVariable Long id,
            @Valid @RequestBody CreateCollaborationRequestDto request
    ) {
        CollaborationRequestDto created = collaborationService.submitApplication(
                id, SecurityUtils.requireCurrentUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/projects/{id}/requests")
    public ResponseEntity<List<CollaborationRequestDto>> getProjectRequests(@PathVariable Long id) {
        return ResponseEntity.ok(collaborationService.getProjectRequests(
                id, SecurityUtils.requireCurrentUserId()));
    }

    @GetMapping("/users/me/requests")
    public ResponseEntity<MyRequestsResponseDto> getMyRequests() {
        return ResponseEntity.ok(collaborationService.getMyRequests(SecurityUtils.requireCurrentUserId()));
    }

    @PatchMapping("/requests/{id}/accept")
    public ResponseEntity<CollaborationRequestDto> acceptRequest(
            @PathVariable Long id,
            @RequestBody(required = false) AcceptRequestDto body
    ) {
        return ResponseEntity.ok(collaborationService.acceptRequest(
                id, SecurityUtils.requireCurrentUserId(), body));
    }

    @PatchMapping("/requests/{id}/reject")
    public ResponseEntity<CollaborationRequestDto> rejectRequest(@PathVariable Long id) {
        return ResponseEntity.ok(collaborationService.rejectRequest(
                id, SecurityUtils.requireCurrentUserId()));
    }

    @PatchMapping("/requests/{id}/withdraw")
    public ResponseEntity<CollaborationRequestDto> withdrawRequest(@PathVariable Long id) {
        return ResponseEntity.ok(collaborationService.withdrawRequest(
                id, SecurityUtils.requireCurrentUserId()));
    }

    @PostMapping("/projects/{id}/invitations")
    public ResponseEntity<CollaborationRequestDto> sendInvitation(
            @PathVariable Long id,
            @Valid @RequestBody CreateInvitationDto request
    ) {
        CollaborationRequestDto created = collaborationService.sendInvitation(
                id, SecurityUtils.requireCurrentUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
