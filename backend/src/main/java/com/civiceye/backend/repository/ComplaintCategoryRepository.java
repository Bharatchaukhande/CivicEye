package com.civiceye.backend.repository;

import com.civiceye.backend.entity.ComplaintCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ComplaintCategoryRepository
        extends JpaRepository<ComplaintCategory, Long> {

    List<ComplaintCategory> findAllByOrderByNameAsc();
}