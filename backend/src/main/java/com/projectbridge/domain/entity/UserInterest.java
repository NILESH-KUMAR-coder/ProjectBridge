package com.projectbridge.domain.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "user_interests", uniqueConstraints = {
        @UniqueConstraint(name = "uq_user_interests_unique", columnNames = {"user_id", "interest_name"})
})
public class UserInterest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "interest_name", nullable = false, length = 100)
    private String interestName;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getInterestName() { return interestName; }
    public void setInterestName(String interestName) { this.interestName = interestName; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
