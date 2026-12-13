package com.projectbridge.repository;

import com.projectbridge.domain.entity.Project;
import com.projectbridge.domain.enums.ProjectStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long>, JpaSpecificationExecutor<Project> {
    List<Project> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    @Query("SELECT DISTINCT p FROM Project p WHERE p.status IN :statuses ORDER BY p.createdAt DESC")
    List<Project> findByStatusInOrderByCreatedAtDesc(@Param("statuses") List<ProjectStatus> statuses);
}
