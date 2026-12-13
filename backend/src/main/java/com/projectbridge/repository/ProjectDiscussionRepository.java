package com.projectbridge.repository;

import com.projectbridge.domain.entity.ProjectDiscussion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectDiscussionRepository extends JpaRepository<ProjectDiscussion, Long> {
    List<ProjectDiscussion> findByProjectIdOrderByIsPinnedDescCreatedAtDesc(Long projectId);
}
