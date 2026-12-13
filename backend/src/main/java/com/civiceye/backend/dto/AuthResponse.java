package com.civiceye.backend.dto;

import com.civiceye.backend.enums.Role;

public record AuthResponse(

    Long userId,
    String fullName,
    String username,
    Role role,
    String token

) {}
