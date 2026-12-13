package com.civiceye.backend.dto;

import com.civiceye.backend.enums.Role;
import com.civiceye.backend.enums.AccountStatus;

import java.util.List;

public record AdminUserResponse(

    Long userId,
    String fullName,
    String username,
    String email,
    Role role,
    AccountStatus accountStatus,
    String designation,
    String politicalParty,
    String officialProfileUrl,
    List<Long> areaIds

) {}