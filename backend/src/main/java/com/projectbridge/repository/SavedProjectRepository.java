package com.projectbridge.repository;

import com.projectbridge.domain.entity.SavedProject;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SavedProjectRepository extends JpaRepository<SavedProject, Long> {
    List<SavedProject> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<SavedProject> findByUserIdAndProjectId(Long userId, Long projectId);
    boolean existsByUserIdAndProjectId(Long userId, Long projectId);
    void deleteByUserIdAndProjectId(Long userId, Long projectId);
}
