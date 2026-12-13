package com.projectbridge.repository;

import com.projectbridge.domain.entity.ProjectMilestone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectMilestoneRepository extends JpaRepository<ProjectMilestone, Long> {
    List<ProjectMilestone> findByProjectIdOrderBySortOrderAscCreatedAtAsc(Long projectId);
}
