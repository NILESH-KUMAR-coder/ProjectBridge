package com.projectbridge.repository;

import com.projectbridge.domain.entity.DiscussionReply;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DiscussionReplyRepository extends JpaRepository<DiscussionReply, Long> {
}
