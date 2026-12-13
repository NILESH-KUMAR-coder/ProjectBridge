package com.projectbridge.domain.entity;

import com.projectbridge.domain.enums.ExperienceLevel;
import com.projectbridge.domain.enums.SkillPriority;
import jakarta.persistence.*;

@Entity
@Table(name = "project_required_skills", uniqueConstraints = {
        @UniqueConstraint(name = "uq_project_req_skills", columnNames = {"project_id", "skill_id"})
})
public class ProjectRequiredSkill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "skill_id", nullable = false)
    private Skill skill;

    @Enumerated(EnumType.STRING)
    @Column(name = "minimum_experience", nullable = false, length = 30)
    private ExperienceLevel minimumExperience = ExperienceLevel.BEGINNER;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SkillPriority priority = SkillPriority.REQUIRED;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Project getProject() { return project; }
    public void setProject(Project project) { this.project = project; }

    public Skill getSkill() { return skill; }
    public void setSkill(Skill skill) { this.skill = skill; }

    public ExperienceLevel getMinimumExperience() { return minimumExperience; }
    public void setMinimumExperience(ExperienceLevel minimumExperience) { this.minimumExperience = minimumExperience; }

    public SkillPriority getPriority() { return priority; }
    public void setPriority(SkillPriority priority) { this.priority = priority; }
}
