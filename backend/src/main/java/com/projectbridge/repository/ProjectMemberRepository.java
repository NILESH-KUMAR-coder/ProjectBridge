package com.projectbridge.repository;

import com.projectbridge.domain.entity.ProjectMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProjectMemberRepository extends JpaRepository<ProjectMember, Long> {
    List<ProjectMember> findByProjectIdOrderByIsOwnerDescJoinedAtAsc(Long projectId);
    List<ProjectMember> findByUserIdOrderByJoinedAtDesc(Long userId);
    Optional<ProjectMember> findByProjectIdAndUserId(Long projectId, Long userId);
    boolean existsByProjectIdAndUserId(Long projectId, Long userId);
    long countByProjectId(Long projectId);

    @Query("SELECT pm FROM ProjectMember pm JOIN FETCH pm.project p WHERE pm.user.id = :userId ORDER BY pm.joinedAt DESC")
    List<ProjectMember> findByUserIdWithProject(@Param("userId") Long userId);
}
