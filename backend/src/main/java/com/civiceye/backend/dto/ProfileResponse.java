package com.civiceye.backend.dto;

import com.civiceye.backend.enums.Role;

import java.time.Instant;
import java.util.List;

public record ProfileResponse(

        Long userId,
        String fullName,
        String username,
        Role role,

        String bio,
        String profileImageUrl,

        Long areaId,
        String areaName,

        String designation,
        String politicalParty,
        String officialProfileUrl,

        List<LocationResponse> assignedAreas,

        Instant joinedAt

) {}