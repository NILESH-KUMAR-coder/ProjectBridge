package com.projectbridge.domain.entity;

import com.projectbridge.domain.enums.RequestStatus;
import com.projectbridge.domain.enums.RequestType;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "collaboration_requests")
public class CollaborationRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "applicant_id", nullable = false)
    private User applicant;

    @Enumerated(EnumType.STRING)
    @Column(name = "request_type", nullable = false, length = 20)
    private RequestType requestType = RequestType.APPLICATION;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String introduction;

    @Column(name = "relevant_skills", nullable = false, length = 500)
    private String relevantSkills;

    @Column(name = "reason_for_joining", nullable = false, columnDefinition = "TEXT")
    private String reasonForJoining;

    @Column(name = "proposed_contribution", nullable = false, columnDefinition = "TEXT")
    private String proposedContribution;

    @Column(columnDefinition = "TEXT")
    private String message;

    @Column(name = "proposed_role", length = 100)
    private String proposedRole;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RequestStatus status = RequestStatus.PENDING;

    @Column(name = "match_score_snapshot")
    private Double matchScoreSnapshot;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by_id")
    private User reviewedBy;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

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

    public Project getProject() { return project; }
    public void setProject(Project project) { this.project = project; }

    public User getApplicant() { return applicant; }
    public void setApplicant(User applicant) { this.applicant = applicant; }

    public RequestType getRequestType() { return requestType; }
    public void setRequestType(RequestType requestType) { this.requestType = requestType; }

    public String getIntroduction() { return introduction; }
    public void setIntroduction(String introduction) { this.introduction = introduction; }

    public String getRelevantSkills() { return relevantSkills; }
    public void setRelevantSkills(String relevantSkills) { this.relevantSkills = relevantSkills; }

    public String getReasonForJoining() { return reasonForJoining; }
    public void setReasonForJoining(String reasonForJoining) { this.reasonForJoining = reasonForJoining; }

    public String getProposedContribution() { return proposedContribution; }
    public void setProposedContribution(String proposedContribution) { this.proposedContribution = proposedContribution; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getProposedRole() { return proposedRole; }
    public void setProposedRole(String proposedRole) { this.proposedRole = proposedRole; }

    public RequestStatus getStatus() { return status; }
    public void setStatus(RequestStatus status) { this.status = status; }

    public Double getMatchScoreSnapshot() { return matchScoreSnapshot; }
    public void setMatchScoreSnapshot(Double matchScoreSnapshot) { this.matchScoreSnapshot = matchScoreSnapshot; }

    public User getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(User reviewedBy) { this.reviewedBy = reviewedBy; }

    public Instant getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(Instant reviewedAt) { this.reviewedAt = reviewedAt; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
