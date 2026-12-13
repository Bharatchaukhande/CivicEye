package com.civiceye.backend.repository;

import com.civiceye.backend.entity.CitizenProfile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CitizenProfileRepository
        extends JpaRepository<CitizenProfile, Long> {

}