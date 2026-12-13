package com.projectbridge.controller;

import com.projectbridge.dto.user.AddUserSkillRequest;
import com.projectbridge.dto.user.SkillDto;
import com.projectbridge.dto.user.UserSkillDto;
import com.projectbridge.security.SecurityUtils;
import com.projectbridge.service.SkillService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class SkillController {

    private final SkillService skillService;

    public SkillController(SkillService skillService) {
        this.skillService = skillService;
    }

    @GetMapping("/skills")
    public ResponseEntity<List<SkillDto>> listSkills(@RequestParam(required = false) String q) {
        return ResponseEntity.ok(skillService.listCatalog(q));
    }

    @GetMapping("/users/me/skills")
    public ResponseEntity<List<UserSkillDto>> getMySkills() {
        return ResponseEntity.ok(skillService.getUserSkills(SecurityUtils.requireCurrentUserId()));
    }

    @PostMapping("/users/me/skills")
    public ResponseEntity<UserSkillDto> addMySkill(@Valid @RequestBody AddUserSkillRequest request) {
        UserSkillDto created = skillService.addSkillToUser(SecurityUtils.requireCurrentUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/users/me/skills/{skillId}")
    public ResponseEntity<UserSkillDto> updateMySkill(
            @PathVariable Long skillId,
            @Valid @RequestBody AddUserSkillRequest request
    ) {
        return ResponseEntity.ok(skillService.updateUserSkill(SecurityUtils.requireCurrentUserId(), skillId, request));
    }

    @DeleteMapping("/users/me/skills/{skillId}")
    public ResponseEntity<Void> removeMySkill(@PathVariable Long skillId) {
        skillService.removeSkillFromUser(SecurityUtils.requireCurrentUserId(), skillId);
        return ResponseEntity.noContent().build();
    }
}
