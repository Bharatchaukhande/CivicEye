package com.civiceye.backend.dto;

import jakarta.validation.constraints.*;

public record UpdateProfileRequest(

        @NotBlank
        @Size(max = 100)
        String fullName,

        @Size(max = 500)
        String bio,

        @Size(max = 500)
        String profileImageUrl

) {}