package com.projectbridge.repository;

import com.projectbridge.domain.entity.ProjectTask;
import com.projectbridge.domain.enums.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface ProjectTaskRepository extends JpaRepository<ProjectTask, Long> {
    List<ProjectTask> findByProjectIdOrderByCreatedAtDesc(Long projectId);
    long countByProjectId(Long projectId);
    long countByProjectIdAndStatus(Long projectId, TaskStatus status);
    List<ProjectTask> findByAssigneeIdAndStatusNotAndDueDateBetween(Long assigneeId, TaskStatus status, LocalDate start, LocalDate end);
}
