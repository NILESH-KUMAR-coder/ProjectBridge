package com.projectbridge.controller;

import com.projectbridge.dto.workspace.*;
import com.projectbridge.security.SecurityUtils;
import com.projectbridge.service.WorkspaceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class WorkspaceController {

    private final WorkspaceService workspaceService;

    public WorkspaceController(WorkspaceService workspaceService) {
        this.workspaceService = workspaceService;
    }

    @GetMapping("/projects/{id}/workspace")
    public ResponseEntity<WorkspaceDto> getWorkspace(@PathVariable Long id) {
        return ResponseEntity.ok(workspaceService.getWorkspace(id, SecurityUtils.requireCurrentUserId()));
    }

    @PostMapping("/projects/{id}/tasks")
    public ResponseEntity<TaskDto> createTask(
            @PathVariable Long id,
            @Valid @RequestBody TaskRequestDto request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(workspaceService.createTask(id, SecurityUtils.requireCurrentUserId(), request));
    }

    @PutMapping("/tasks/{id}")
    public ResponseEntity<TaskDto> updateTask(
            @PathVariable Long id,
            @Valid @RequestBody TaskRequestDto request
    ) {
        return ResponseEntity.ok(workspaceService.updateTask(id, SecurityUtils.requireCurrentUserId(), request));
    }

    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        workspaceService.deleteTask(id, SecurityUtils.requireCurrentUserId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/projects/{id}/milestones")
    public ResponseEntity<MilestoneDto> createMilestone(
            @PathVariable Long id,
            @Valid @RequestBody MilestoneRequestDto request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(workspaceService.createMilestone(id, SecurityUtils.requireCurrentUserId(), request));
    }

    @PutMapping("/milestones/{id}")
    public ResponseEntity<MilestoneDto> updateMilestone(
            @PathVariable Long id,
            @Valid @RequestBody MilestoneRequestDto request
    ) {
        return ResponseEntity.ok(workspaceService.updateMilestone(id, SecurityUtils.requireCurrentUserId(), request));
    }

    @DeleteMapping("/milestones/{id}")
    public ResponseEntity<Void> deleteMilestone(@PathVariable Long id) {
        workspaceService.deleteMilestone(id, SecurityUtils.requireCurrentUserId());
        return ResponseEntity.noContent().build();
    }
}
