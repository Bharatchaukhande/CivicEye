
package com.civiceye.backend.repository;

import com.civiceye.backend.entity.ComplaintDetail;
import com.civiceye.backend.enums.ComplaintStatus;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface ComplaintDetailRepository
        extends JpaRepository<ComplaintDetail, Long> {

    List<ComplaintDetail> findByStatus(
            ComplaintStatus status);

    List<ComplaintDetail>
    findByStatusAndVerificationDeadlineLessThanEqual(
            ComplaintStatus status,
            Instant deadline);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT c FROM ComplaintDetail c
            WHERE c.postId = :postId
            """)
    Optional<ComplaintDetail> findByIdForUpdate(
            @Param("postId") Long postId);
}
