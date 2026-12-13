package com.civiceye.backend.repository;

import com.civiceye.backend.entity.District;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DistrictRepository
        extends JpaRepository<District, Long> {

    List<District> findByState_StateIdOrderByNameAsc(
        Long stateId
    );
}