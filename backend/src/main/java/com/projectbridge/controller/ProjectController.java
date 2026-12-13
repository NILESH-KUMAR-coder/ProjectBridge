package com.projectbridge.controller;

import com.projectbridge.domain.enums.CollaborationType;
import com.projectbridge.domain.enums.ProjectCategory;
import com.projectbridge.domain.enums.ProjectStage;
import com.projectbridge.domain.enums.ProjectStatus;
import com.projectbridge.dto.common.PageResponse;
import com.projectbridge.dto.project.CreateProjectRequest;
import com.projectbridge.dto.project.ProjectCardDto;
import com.projectbridge.dto.project.ProjectDetailDto;
import com.projectbridge.security.SecurityUtils;
import com.projectbridge.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @PostMapping
    public ResponseEntity<ProjectDetailDto> createProject(@Valid @RequestBody CreateProjectRequest request) {
        Long userId = SecurityUtils.requireCurrentUserId();
        return ResponseEntity.status(HttpStatus.CREATED).body(projectService.createProject(userId, request));
    }

    @GetMapping
    public ResponseEntity<PageResponse<ProjectCardDto>> discoverProjects(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) ProjectCategory category,
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) ProjectStage stage,
            @RequestParam(required = false) CollaborationType collaborationType,
            @RequestParam(required = false) ProjectStatus status,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        Long viewerId = SecurityUtils.getCurrentUserId().orElse(null);
        return ResponseEntity.ok(projectService.discoverProjects(
                viewerId, search, category, skill, stage, collaborationType, status, sort, page, size));
    }

    @GetMapping("/recommended")
    public ResponseEntity<List<ProjectCardDto>> getRecommendedProjects() {
        return ResponseEntity.ok(projectService.getRecommendedProjects(SecurityUtils.requireCurrentUserId()));
    }

    @GetMapping("/mine")
    public ResponseEntity<List<ProjectCardDto>> getMyProjects() {
        return ResponseEntity.ok(projectService.getMyProjects(SecurityUtils.requireCurrentUserId()));
    }

    @GetMapping("/saved")
    public ResponseEntity<List<ProjectCardDto>> getSavedProjects() {
        return ResponseEntity.ok(projectService.getSavedProjects(SecurityUtils.requireCurrentUserId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectDetailDto> getProjectDetail(@PathVariable Long id) {
        Long viewerId = SecurityUtils.getCurrentUserId().orElse(null);
        return ResponseEntity.ok(projectService.getProjectDetail(id, viewerId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjectDetailDto> updateProject(
            @PathVariable Long id,
            @Valid @RequestBody CreateProjectRequest request
    ) {
        return ResponseEntity.ok(projectService.updateProject(id, SecurityUtils.requireCurrentUserId(), request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id, SecurityUtils.requireCurrentUserId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/save")
    public ResponseEntity<Void> saveProject(@PathVariable Long id) {
        projectService.saveProject(SecurityUtils.requireCurrentUserId(), id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}/save")
    public ResponseEntity<Void> unsaveProject(@PathVariable Long id) {
        projectService.unsaveProject(SecurityUtils.requireCurrentUserId(), id);
        return ResponseEntity.noContent().build();
    }
}
