package com.civiceye.backend.dto;

import com.civiceye.backend.enums.Role;
import com.civiceye.backend.enums.AccountStatus;

public record SignupResponse(
    Long userId,
    String username,
    Role role,
    AccountStatus accountStatus,
    String message
) {}
