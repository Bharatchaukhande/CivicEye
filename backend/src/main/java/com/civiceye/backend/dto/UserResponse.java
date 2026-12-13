package com.civiceye.backend.dto;

import com.civiceye.backend.enums.Role;
import com.civiceye.backend.enums.AccountStatus;

public record UserResponse(
    Long userId,
    String fullName,
    String username,
    String email,
    Role role,
    AccountStatus accountStatus
) {}