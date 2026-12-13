package com.projectbridge.controller;

import com.projectbridge.dto.discussion.CreateDiscussionDto;
import com.projectbridge.dto.discussion.CreateReplyDto;
import com.projectbridge.dto.discussion.DiscussionDto;
import com.projectbridge.dto.discussion.DiscussionReplyDto;
import com.projectbridge.security.SecurityUtils;
import com.projectbridge.service.DiscussionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class DiscussionController {

    private final DiscussionService discussionService;

    public DiscussionController(DiscussionService discussionService) {
        this.discussionService = discussionService;
    }

    @GetMapping("/projects/{id}/discussions")
    public ResponseEntity<List<DiscussionDto>> listDiscussions(@PathVariable Long id) {
        return ResponseEntity.ok(discussionService.listDiscussions(id, SecurityUtils.requireCurrentUserId()));
    }

    @PostMapping("/projects/{id}/discussions")
    public ResponseEntity<DiscussionDto> createDiscussion(
            @PathVariable Long id,
            @Valid @RequestBody CreateDiscussionDto request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(discussionService.createDiscussion(id, SecurityUtils.requireCurrentUserId(), request));
    }

    @PutMapping("/discussions/{id}")
    public ResponseEntity<DiscussionDto> updateDiscussion(
            @PathVariable Long id,
            @Valid @RequestBody CreateDiscussionDto request
    ) {
        return ResponseEntity.ok(discussionService.updateDiscussion(id, SecurityUtils.requireCurrentUserId(), request));
    }

    @DeleteMapping("/discussions/{id}")
    public ResponseEntity<Void> deleteDiscussion(@PathVariable Long id) {
        discussionService.deleteDiscussion(id, SecurityUtils.requireCurrentUserId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/discussions/{id}/replies")
    public ResponseEntity<DiscussionReplyDto> addReply(
            @PathVariable Long id,
            @Valid @RequestBody CreateReplyDto request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(discussionService.addReply(id, SecurityUtils.requireCurrentUserId(), request));
    }

    @PutMapping("/replies/{id}")
    public ResponseEntity<DiscussionReplyDto> updateReply(
            @PathVariable Long id,
            @Valid @RequestBody CreateReplyDto request
    ) {
        return ResponseEntity.ok(discussionService.updateReply(id, SecurityUtils.requireCurrentUserId(), request));
    }

    @DeleteMapping("/replies/{id}")
    public ResponseEntity<Void> deleteReply(@PathVariable Long id) {
        discussionService.deleteReply(id, SecurityUtils.requireCurrentUserId());
        return ResponseEntity.noContent().build();
    }
}
