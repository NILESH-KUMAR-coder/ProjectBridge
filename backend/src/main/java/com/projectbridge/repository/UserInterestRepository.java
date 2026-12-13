package com.projectbridge.repository;

import com.projectbridge.domain.entity.UserInterest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserInterestRepository extends JpaRepository<UserInterest, Long> {
    List<UserInterest> findByUserIdOrderByInterestNameAsc(Long userId);
    void deleteByUserId(Long userId);
}
