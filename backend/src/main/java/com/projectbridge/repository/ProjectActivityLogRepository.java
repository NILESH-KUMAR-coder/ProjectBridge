package com.projectbridge.repository;

import com.projectbridge.domain.entity.ProjectActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectActivityLogRepository extends JpaRepository<ProjectActivityLog, Long> {
    List<ProjectActivityLog> findTop30ByProjectIdOrderByCreatedAtDesc(Long projectId);
}
