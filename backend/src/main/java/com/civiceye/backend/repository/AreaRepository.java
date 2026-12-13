package com.civiceye.backend.repository;

import com.civiceye.backend.entity.Area;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AreaRepository
        extends JpaRepository<Area, Long> {

    List<Area> findByDistrict_DistrictIdOrderByNameAsc(
        Long districtId
    );
}