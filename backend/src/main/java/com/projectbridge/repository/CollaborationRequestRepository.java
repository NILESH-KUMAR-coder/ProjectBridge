package com.projectbridge.repository;

import com.projectbridge.domain.entity.CollaborationRequest;
import com.projectbridge.domain.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CollaborationRequestRepository extends JpaRepository<CollaborationRequest, Long> {
    List<CollaborationRequest> findByProjectIdOrderByCreatedAtDesc(Long projectId);
    List<CollaborationRequest> findByApplicantIdOrderByCreatedAtDesc(Long applicantId);
    List<CollaborationRequest> findByProjectOwnerIdAndStatusOrderByCreatedAtDesc(Long ownerId, RequestStatus status);
    boolean existsByProjectIdAndApplicantIdAndStatus(Long projectId, Long applicantId, RequestStatus status);
    Optional<CollaborationRequest> findTopByProjectIdAndApplicantIdOrderByCreatedAtDesc(Long projectId, Long applicantId);
}
