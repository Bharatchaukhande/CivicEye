package com.civiceye.backend.repository;

import com.civiceye.backend.entity.State;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StateRepository
        extends JpaRepository<State, Long> {

    List<State> findByCountry_CountryIdOrderByNameAsc(
        Long countryId
    );
}
