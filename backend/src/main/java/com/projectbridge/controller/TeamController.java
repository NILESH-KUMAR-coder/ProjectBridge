package com.projectbridge.controller;

import com.projectbridge.dto.collaboration.TeamSummaryDto;
import com.projectbridge.dto.collaboration.UpdateMemberRoleDto;
import com.projectbridge.dto.project.ProjectMemberDto;
import com.projectbridge.security.SecurityUtils;
import com.projectbridge.service.TeamService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    @GetMapping("/projects/{id}/members")
    public ResponseEntity<List<ProjectMemberDto>> getProjectMembers(@PathVariable Long id) {
        return ResponseEntity.ok(teamService.getProjectMembers(id));
    }

    @PatchMapping("/projects/{id}/members/{userId}")
    public ResponseEntity<ProjectMemberDto> updateMemberRole(
            @PathVariable Long id,
            @PathVariable Long userId,
            @Valid @RequestBody UpdateMemberRoleDto body
    ) {
        return ResponseEntity.ok(teamService.updateMemberRole(
                id, userId, SecurityUtils.requireCurrentUserId(), body.projectRole()));
    }

    @DeleteMapping("/projects/{id}/members/{userId}")
    public ResponseEntity<Void> removeOrLeaveMember(@PathVariable Long id, @PathVariable Long userId) {
        teamService.removeOrLeaveMember(id, userId, SecurityUtils.requireCurrentUserId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/users/me/teams")
    public ResponseEntity<List<TeamSummaryDto>> getMyTeams() {
        return ResponseEntity.ok(teamService.getMyTeams(SecurityUtils.requireCurrentUserId()));
    }
}
