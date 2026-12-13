package com.projectbridge.domain.entity;

import com.projectbridge.domain.enums.*;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "projects")
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "problem_statement", nullable = false, columnDefinition = "TEXT")
    private String problemStatement;

    @Column(name = "proposed_solution", nullable = false, columnDefinition = "TEXT")
    private String proposedSolution;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private ProjectCategory category;

    @Enumerated(EnumType.STRING)
    @Column(name = "preferred_experience_level", nullable = false, length = 30)
    private PreferredExperienceLevel preferredExperienceLevel = PreferredExperienceLevel.INTERMEDIATE;

    @Column(name = "team_size_limit", nullable = false)
    private Integer teamSizeLimit = 4;

    @Column(name = "expected_duration", nullable = false, length = 80)
    private String expectedDuration;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private ProjectStage stage = ProjectStage.IDEA;

    @Enumerated(EnumType.STRING)
    @Column(name = "collaboration_type", nullable = false, length = 40)
    private CollaborationType collaborationType = CollaborationType.REMOTE;

    @Column(name = "weekly_hours_expected", nullable = false)
    private Integer weeklyHoursExpected = 10;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ProjectStatus status = ProjectStatus.OPEN;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProjectRequiredSkill> requiredSkills = new ArrayList<>();

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProjectInterest> interests = new ArrayList<>();

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProjectMember> members = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        if (createdAt == null) createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getOwner() { return owner; }
    public void setOwner(User owner) { this.owner = owner; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getProblemStatement() { return problemStatement; }
    public void setProblemStatement(String problemStatement) { this.problemStatement = problemStatement; }

    public String getProposedSolution() { return proposedSolution; }
    public void setProposedSolution(String proposedSolution) { this.proposedSolution = proposedSolution; }

    public ProjectCategory getCategory() { return category; }
    public void setCategory(ProjectCategory category) { this.category = category; }

    public PreferredExperienceLevel getPreferredExperienceLevel() { return preferredExperienceLevel; }
    public void setPreferredExperienceLevel(PreferredExperienceLevel preferredExperienceLevel) { this.preferredExperienceLevel = preferredExperienceLevel; }

    public Integer getTeamSizeLimit() { return teamSizeLimit; }
    public void setTeamSizeLimit(Integer teamSizeLimit) { this.teamSizeLimit = teamSizeLimit; }

    public String getExpectedDuration() { return expectedDuration; }
    public void setExpectedDuration(String expectedDuration) { this.expectedDuration = expectedDuration; }

    public ProjectStage getStage() { return stage; }
    public void setStage(ProjectStage stage) { this.stage = stage; }

    public CollaborationType getCollaborationType() { return collaborationType; }
    public void setCollaborationType(CollaborationType collaborationType) { this.collaborationType = collaborationType; }

    public Integer getWeeklyHoursExpected() { return weeklyHoursExpected; }
    public void setWeeklyHoursExpected(Integer weeklyHoursExpected) { this.weeklyHoursExpected = weeklyHoursExpected; }

    public ProjectStatus getStatus() { return status; }
    public void setStatus(ProjectStatus status) { this.status = status; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }

    public List<ProjectRequiredSkill> getRequiredSkills() { return requiredSkills; }
    public void setRequiredSkills(List<ProjectRequiredSkill> requiredSkills) { this.requiredSkills = requiredSkills; }

    public List<ProjectInterest> getInterests() { return interests; }
    public void setInterests(List<ProjectInterest> interests) { this.interests = interests; }

    public List<ProjectMember> getMembers() { return members; }
    public void setMembers(List<ProjectMember> members) { this.members = members; }
}
