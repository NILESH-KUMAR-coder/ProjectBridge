package com.projectbridge.domain.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "project_interests", uniqueConstraints = {
        @UniqueConstraint(name = "uq_project_interests_unique", columnNames = {"project_id", "interest_name"})
})
public class ProjectInterest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(name = "interest_name", nullable = false, length = 100)
    private String interestName;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Project getProject() { return project; }
    public void setProject(Project project) { this.project = project; }

    public String getInterestName() { return interestName; }
    public void setInterestName(String interestName) { this.interestName = interestName; }
}
