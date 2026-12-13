package com.projectbridge;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ProjectBridgeIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void demoAccountCanLoginAndLoadDashboard() throws Exception {
        String loginBody = """
                {
                  "email": "alex.chen@demo.projectbridge.dev",
                  "password": "DemoPass123!"
                }
                """;

        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.fullName").value("Alex Chen (Demo)"))
                .andReturn();

        String token = objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(get("/api/v1/dashboard")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.createdProjects").isArray())
                .andExpect(jsonPath("$.recommendedProjects").isArray())
                .andExpect(jsonPath("$.activeTeams").isArray());
    }

    @Test
    void fullEndToEndCollaborationWorkflowAndSecurityChecks() throws Exception {
        // 1. Register Owner and Contributor
        String ownerToken = registerUser("owner.e2e@example.com", "StrongPass123!", "Jordan Owner");
        String contributorToken = registerUser("contrib.e2e@example.com", "StrongPass123!", "Sam Contributor");
        String outsiderToken = registerUser("outsider.e2e@example.com", "StrongPass123!", "Taylor Outsider");

        // 2. Contributor updates profile & avatar upload security check
        String profileUpdate = """
                {
                  "fullName": "Sam Contributor",
                  "headline": "Java & ML Student",
                  "bio": "Passionate about AI finance tools.",
                  "backgroundType": "STUDENT",
                  "educationOrBackground": "B.S. Computer Science",
                  "availabilityStatus": "AVAILABLE",
                  "experienceLevel": "INTERMEDIATE",
                  "weeklyAvailabilityHours": 14,
                  "preferredCollaborationRole": "ML Engineer",
                  "preferredCategories": ["ARTIFICIAL_INTELLIGENCE"],
                  "interests": ["FinTech", "Machine Learning"]
                }
                """;

        mockMvc.perform(put("/api/v1/users/me")
                        .header("Authorization", "Bearer " + contributorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(profileUpdate))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.preferredCollaborationRole").value("ML Engineer"));

        // Reject spoofed non-PNG avatar
        MockMultipartFile badFile = new MockMultipartFile(
                "file", "evil.png", "image/png", "not-actually-a-png".getBytes());
        mockMvc.perform(multipart("/api/v1/users/me/avatar")
                        .file(badFile)
                        .header("Authorization", "Bearer " + contributorToken))
                .andExpect(status().isBadRequest());

        // Accept valid PNG signature
        byte[] validPngHeader = new byte[]{(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0};
        MockMultipartFile goodFile = new MockMultipartFile(
                "file", "avatar.png", "image/png", validPngHeader);
        mockMvc.perform(multipart("/api/v1/users/me/avatar")
                        .file(goodFile)
                        .header("Authorization", "Bearer " + contributorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.avatarUrl").isNotEmpty());

        // 3. Contributor adds skills & verifies duplicate prevention
        String addJavaSkill = """
                {
                  "skillName": "Java",
                  "experienceLevel": "INTERMEDIATE",
                  "description": "Spring Boot APIs"
                }
                """;
        MvcResult skillRes = mockMvc.perform(post("/api/v1/users/me/skills")
                        .header("Authorization", "Bearer " + contributorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(addJavaSkill))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.skillName").value("Java"))
                .andReturn();
        long javaSkillId = objectMapper.readTree(skillRes.getResponse().getContentAsString()).get("skillId").asLong();

        // Duplicate skill rejected with 409 Conflict
        mockMvc.perform(post("/api/v1/users/me/skills")
                        .header("Authorization", "Bearer " + contributorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(addJavaSkill))
                .andExpect(status().isConflict());

        // Add Machine Learning skill
        mockMvc.perform(post("/api/v1/users/me/skills")
                        .header("Authorization", "Bearer " + contributorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "skillName": "Machine Learning",
                                  "experienceLevel": "ADVANCED",
                                  "description": "Classification and forecasting"
                                }
                                """))
                .andExpect(status().isCreated());

        // 4. Owner creates project with teamSizeLimit = 2 (owner + 1 collaborator)
        String createProjectBody = """
                {
                  "title": "Smart Budget Assistant E2E",
                  "description": "AI budgeting tool for university students.",
                  "problemStatement": "Students lack clear spending forecasts.",
                  "proposedSolution": "Spring Boot + React + ML categorization engine.",
                  "category": "ARTIFICIAL_INTELLIGENCE",
                  "preferredExperienceLevel": "INTERMEDIATE",
                  "teamSizeLimit": 2,
                  "expectedDuration": "8 weeks",
                  "stage": "PROTOTYPE",
                  "collaborationType": "REMOTE",
                  "weeklyHoursExpected": 10,
                  "requiredSkills": [
                    { "skillName": "Java", "minimumExperience": "INTERMEDIATE", "priority": "REQUIRED" },
                    { "skillName": "Machine Learning", "minimumExperience": "INTERMEDIATE", "priority": "REQUIRED" }
                  ],
                  "interests": ["FinTech"]
                }
                """;

        MvcResult projectRes = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createProjectBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Smart Budget Assistant E2E"))
                .andExpect(jsonPath("$.currentMemberCount").value(1))
                .andReturn();
        long projectId = objectMapper.readTree(projectRes.getResponse().getContentAsString()).get("id").asLong();

        // Security: Contributor cannot edit owner's project
        mockMvc.perform(put("/api/v1/projects/" + projectId)
                        .header("Authorization", "Bearer " + contributorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createProjectBody))
                .andExpect(status().isForbidden());

        // 5. Contributor discovers project and sees match explanation
        mockMvc.perform(get("/api/v1/projects")
                        .param("search", "Smart Budget Assistant E2E")
                        .param("sort", "relevance")
                        .header("Authorization", "Bearer " + contributorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(projectId))
                .andExpect(jsonPath("$.content[0].matchExplanation.overallScore").value(100.0));

        // 6. Contributor applies to join & duplicate pending application is rejected
        String applyBody = """
                {
                  "introduction": "Hi, I build Java backends and ML models.",
                  "relevantSkills": "Java, Machine Learning",
                  "reasonForJoining": "Excited about FinTech education.",
                  "proposedContribution": "Build the ML expense categorization pipeline.",
                  "proposedRole": "ML Engineer"
                }
                """;
        MvcResult reqRes = mockMvc.perform(post("/api/v1/projects/" + projectId + "/requests")
                        .header("Authorization", "Bearer " + contributorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(applyBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn();
        long requestId = objectMapper.readTree(reqRes.getResponse().getContentAsString()).get("id").asLong();

        // Duplicate pending request blocked
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/requests")
                        .header("Authorization", "Bearer " + contributorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(applyBody))
                .andExpect(status().isConflict());

        // Security: Outsider cannot access private workspace before acceptance
        mockMvc.perform(get("/api/v1/projects/" + projectId + "/workspace")
                        .header("Authorization", "Bearer " + contributorToken))
                .andExpect(status().isForbidden());

        // Security: Contributor cannot accept their own application
        mockMvc.perform(patch("/api/v1/requests/" + requestId + "/accept")
                        .header("Authorization", "Bearer " + contributorToken))
                .andExpect(status().isForbidden());

        // 7. Owner reviews & accepts application
        mockMvc.perform(get("/api/v1/projects/" + projectId + "/requests")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].matchExplanation.overallScore").value(100.0));

        mockMvc.perform(patch("/api/v1/requests/" + requestId + "/accept")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"assignedRole\":\"ML Lead\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACCEPTED"));

        // Team-size limit check: outsider cannot apply when team is at 2/2 capacity
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/requests")
                        .header("Authorization", "Bearer " + outsiderToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(applyBody))
                .andExpect(status().isConflict());

        // 8. Contributor accesses workspace, creates milestone & task, updates progress
        mockMvc.perform(get("/api/v1/projects/" + projectId + "/workspace")
                        .header("Authorization", "Bearer " + contributorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.members.length()").value(2));

        // Fetch contributor userId
        MvcResult meRes = mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + contributorToken))
                .andReturn();
        long contributorId = objectMapper.readTree(meRes.getResponse().getContentAsString()).get("id").asLong();

        // Owner creates and assigns task to contributor
        String taskBody = """
                {
                  "title": "Train expense classifier",
                  "description": "Use scikit-learn baseline",
                  "status": "TODO",
                  "priority": "HIGH",
                  "assigneeId": %d
                }
                """.formatted(contributorId);

        MvcResult taskRes = mockMvc.perform(post("/api/v1/projects/" + projectId + "/tasks")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(taskBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.assigneeId").value(contributorId))
                .andReturn();
        long taskId = objectMapper.readTree(taskRes.getResponse().getContentAsString()).get("id").asLong();

        // Contributor completes task
        mockMvc.perform(put("/api/v1/tasks/" + taskId)
                        .header("Authorization", "Bearer " + contributorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Train expense classifier",
                                  "description": "Model trained with 91%% validation F1",
                                  "status": "COMPLETED",
                                  "priority": "HIGH",
                                  "assigneeId": %d
                                }
                                """.formatted(contributorId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        // Progress updated
        mockMvc.perform(get("/api/v1/projects/" + projectId + "/workspace")
                        .header("Authorization", "Bearer " + contributorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.progress.totalTasks").value(1))
                .andExpect(jsonPath("$.progress.completedTasks").value(1))
                .andExpect(jsonPath("$.progress.completionPercentage").value(100.0));

        // 9. Discussion & replies + ownership check
        MvcResult discRes = mockMvc.perform(post("/api/v1/projects/" + projectId + "/discussions")
                        .header("Authorization", "Bearer " + contributorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Classifier v1 ready",
                                  "content": "Ready for API integration!",
                                  "isImportant": true
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        long discussionId = objectMapper.readTree(discRes.getResponse().getContentAsString()).get("id").asLong();

        // Owner cannot delete contributor's message
        mockMvc.perform(delete("/api/v1/discussions/" + discussionId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isForbidden());

        // Owner replies to contributor's discussion
        mockMvc.perform(post("/api/v1/discussions/" + discussionId + "/replies")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\": \"Awesome, hooking up the endpoint now!\"}"))
                .andExpect(status().isCreated());

        // 10. Notifications received and marked read
        MvcResult notifRes = mockMvc.perform(get("/api/v1/notifications")
                        .header("Authorization", "Bearer " + contributorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(org.hamcrest.Matchers.greaterThanOrEqualTo(2)))
                .andReturn();

        JsonNode notifJson = objectMapper.readTree(notifRes.getResponse().getContentAsString());
        long notifId = notifJson.get("items").get(0).get("id").asLong();

        // Owner cannot mark contributor's notification as read
        mockMvc.perform(patch("/api/v1/notifications/" + notifId + "/read")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/v1/notifications/" + notifId + "/read")
                        .header("Authorization", "Bearer " + contributorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isRead").value(true));

        // Cleanup skill removal check
        mockMvc.perform(delete("/api/v1/users/me/skills/" + javaSkillId)
                        .header("Authorization", "Bearer " + contributorToken))
                .andExpect(status().isNoContent());

        assertThat(projectId).isPositive();
    }

    private String registerUser(String email, String password, String fullName) throws Exception {
        String body = """
                {
                  "email": "%s",
                  "password": "%s",
                  "fullName": "%s",
                  "backgroundType": "STUDENT"
                }
                """.formatted(email, password, fullName);
        MvcResult res = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("token").asText();
    }
}
