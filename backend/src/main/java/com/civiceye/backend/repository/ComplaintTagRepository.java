package com.civiceye.backend.repository;

import com.civiceye.backend.entity.ComplaintTag;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ComplaintTagRepository
        extends JpaRepository<ComplaintTag, Long> {

    List<ComplaintTag> findByComplaint_PostId(Long postId);

    List<ComplaintTag> findByRepresentative_UserId(Long userId);
}
