package com.projectbridge.repository;

import com.projectbridge.domain.entity.ProjectView;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectViewRepository extends JpaRepository<ProjectView, Long> {
    Optional<ProjectView> findByUserIdAndProjectId(Long userId, Long projectId);
    List<ProjectView> findTop6ByUserIdOrderByViewedAtDesc(Long userId);
}
