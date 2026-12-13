package com.civiceye.backend.service;

import com.civiceye.backend.dto.LocationResponse;
import com.civiceye.backend.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class LocationService {

    private final CountryRepository countryRepository;
    private final StateRepository stateRepository;
    private final DistrictRepository districtRepository;
    private final AreaRepository areaRepository;

    public LocationService(
            CountryRepository countryRepository,
            StateRepository stateRepository,
            DistrictRepository districtRepository,
            AreaRepository areaRepository) {

        this.countryRepository = countryRepository;
        this.stateRepository = stateRepository;
        this.districtRepository = districtRepository;
        this.areaRepository = areaRepository;
    }

    public List<LocationResponse> getCountries() {

        return countryRepository
                .findAllByOrderByNameAsc()
                .stream()
                .map(c -> new LocationResponse(
                    c.getCountryId(), c.getName()
                ))
                .toList();
    }

    public List<LocationResponse> getStates(Long countryId) {

        return stateRepository
                .findByCountry_CountryIdOrderByNameAsc(countryId)
                .stream()
                .map(s -> new LocationResponse(
                    s.getStateId(), s.getName()
                ))
                .toList();
    }

    public List<LocationResponse> getDistricts(Long stateId) {

        return districtRepository
                .findByState_StateIdOrderByNameAsc(stateId)
                .stream()
                .map(d -> new LocationResponse(
                    d.getDistrictId(), d.getName()
                ))
                .toList();
    }

    public List<LocationResponse> getAreas(Long districtId) {

        return areaRepository
                .findByDistrict_DistrictIdOrderByNameAsc(districtId)
                .stream()
                .map(a -> new LocationResponse(
                    a.getAreaId(), a.getName()
                ))
                .toList();
    }
}
