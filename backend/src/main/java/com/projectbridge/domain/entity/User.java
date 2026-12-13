package com.projectbridge.domain.entity;

import com.projectbridge.domain.enums.AvailabilityStatus;
import com.projectbridge.domain.enums.BackgroundType;
import com.projectbridge.domain.enums.ExperienceLevel;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(length = 200)
    private String headline;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(name = "avatar_url", length = 500)
    private String avatarUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "background_type", nullable = false, length = 50)
    private BackgroundType backgroundType = BackgroundType.STUDENT;

    @Column(name = "education_or_background", length = 500)
    private String educationOrBackground;

    @Column(length = 150)
    private String location;

    @Enumerated(EnumType.STRING)
    @Column(name = "availability_status", nullable = false, length = 40)
    private AvailabilityStatus availabilityStatus = AvailabilityStatus.AVAILABLE;

    @Enumerated(EnumType.STRING)
    @Column(name = "experience_level", nullable = false, length = 30)
    private ExperienceLevel experienceLevel = ExperienceLevel.INTERMEDIATE;

    @Column(name = "weekly_availability_hours", nullable = false)
    private Integer weeklyAvailabilityHours = 10;

    @Column(name = "preferred_collaboration_role", length = 100)
    private String preferredCollaborationRole;

    @Column(name = "preferred_categories", length = 500)
    private String preferredCategories;

    @Column(name = "github_url", length = 300)
    private String githubUrl;

    @Column(name = "linkedin_url", length = 300)
    private String linkedinUrl;

    @Column(name = "portfolio_url", length = 300)
    private String portfolioUrl;

    @Column(name = "match_weight_skill", nullable = false)
    private Double matchWeightSkill = 0.50;

    @Column(name = "match_weight_interest", nullable = false)
    private Double matchWeightInterest = 0.20;

    @Column(name = "match_weight_experience", nullable = false)
    private Double matchWeightExperience = 0.20;

    @Column(name = "match_weight_availability", nullable = false)
    private Double matchWeightAvailability = 0.10;

    @Column(nullable = false, length = 30)
    private String role = "USER";

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<UserSkill> skills = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<UserInterest> interests = new ArrayList<>();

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

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getHeadline() { return headline; }
    public void setHeadline(String headline) { this.headline = headline; }

    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }

    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }

    public BackgroundType getBackgroundType() { return backgroundType; }
    public void setBackgroundType(BackgroundType backgroundType) { this.backgroundType = backgroundType; }

    public String getEducationOrBackground() { return educationOrBackground; }
    public void setEducationOrBackground(String educationOrBackground) { this.educationOrBackground = educationOrBackground; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public AvailabilityStatus getAvailabilityStatus() { return availabilityStatus; }
    public void setAvailabilityStatus(AvailabilityStatus availabilityStatus) { this.availabilityStatus = availabilityStatus; }

    public ExperienceLevel getExperienceLevel() { return experienceLevel; }
    public void setExperienceLevel(ExperienceLevel experienceLevel) { this.experienceLevel = experienceLevel; }

    public Integer getWeeklyAvailabilityHours() { return weeklyAvailabilityHours; }
    public void setWeeklyAvailabilityHours(Integer weeklyAvailabilityHours) { this.weeklyAvailabilityHours = weeklyAvailabilityHours; }

    public String getPreferredCollaborationRole() { return preferredCollaborationRole; }
    public void setPreferredCollaborationRole(String preferredCollaborationRole) { this.preferredCollaborationRole = preferredCollaborationRole; }

    public String getPreferredCategories() { return preferredCategories; }
    public void setPreferredCategories(String preferredCategories) { this.preferredCategories = preferredCategories; }

    public String getGithubUrl() { return githubUrl; }
    public void setGithubUrl(String githubUrl) { this.githubUrl = githubUrl; }

    public String getLinkedinUrl() { return linkedinUrl; }
    public void setLinkedinUrl(String linkedinUrl) { this.linkedinUrl = linkedinUrl; }

    public String getPortfolioUrl() { return portfolioUrl; }
    public void setPortfolioUrl(String portfolioUrl) { this.portfolioUrl = portfolioUrl; }

    public Double getMatchWeightSkill() { return matchWeightSkill; }
    public void setMatchWeightSkill(Double matchWeightSkill) { this.matchWeightSkill = matchWeightSkill; }

    public Double getMatchWeightInterest() { return matchWeightInterest; }
    public void setMatchWeightInterest(Double matchWeightInterest) { this.matchWeightInterest = matchWeightInterest; }

    public Double getMatchWeightExperience() { return matchWeightExperience; }
    public void setMatchWeightExperience(Double matchWeightExperience) { this.matchWeightExperience = matchWeightExperience; }

    public Double getMatchWeightAvailability() { return matchWeightAvailability; }
    public void setMatchWeightAvailability(Double matchWeightAvailability) { this.matchWeightAvailability = matchWeightAvailability; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }

    public List<UserSkill> getSkills() { return skills; }
    public void setSkills(List<UserSkill> skills) { this.skills = skills; }

    public List<UserInterest> getInterests() { return interests; }
    public void setInterests(List<UserInterest> interests) { this.interests = interests; }
}
