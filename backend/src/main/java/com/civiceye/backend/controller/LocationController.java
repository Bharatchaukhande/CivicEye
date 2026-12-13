package com.civiceye.backend.controller;

import com.civiceye.backend.dto.LocationResponse;
import com.civiceye.backend.service.LocationService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/locations")
public class LocationController {

    private final LocationService locationService;

    public LocationController(LocationService locationService) {
        this.locationService = locationService;
    }

    @GetMapping("/countries")
    public List<LocationResponse> getCountries() {
        return locationService.getCountries();
    }

    @GetMapping("/states/{countryId}")
    public List<LocationResponse> getStates(
            @PathVariable Long countryId) {

        return locationService.getStates(countryId);
    }

    @GetMapping("/districts/{stateId}")
    public List<LocationResponse> getDistricts(
            @PathVariable Long stateId) {

        return locationService.getDistricts(stateId);
    }

    @GetMapping("/areas/{districtId}")
    public List<LocationResponse> getAreas(
            @PathVariable Long districtId) {

        return locationService.getAreas(districtId);
    }
}
