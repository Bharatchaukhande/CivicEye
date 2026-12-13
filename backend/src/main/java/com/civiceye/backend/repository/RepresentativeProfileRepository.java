package com.civiceye.backend.repository;

import com.civiceye.backend.entity.RepresentativeProfile;
import com.civiceye.backend.enums.AccountStatus;
import com.civiceye.backend.enums.Role;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RepresentativeProfileRepository
        extends JpaRepository<RepresentativeProfile, Long> {

    @Query("""
        SELECT r
        FROM RepresentativeProfile r
        JOIN r.areas a
        WHERE a.areaId = :areaId
        AND r.user.accountStatus = :status
        AND r.user.role = :role
        ORDER BY r.user.fullName
        """)
    List<RepresentativeProfile> findActiveByArea(
            @Param("areaId") Long areaId,
            @Param("status") AccountStatus status,
            @Param("role") Role role
    );
}