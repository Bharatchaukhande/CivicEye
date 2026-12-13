package com.civiceye.backend.dto;

import jakarta.validation.constraints.*;

public record CitizenSignupRequest(

    @NotBlank
    @Size(max = 100)
    String fullName,

    @NotBlank
    @Size(min = 3, max = 30)
    @Pattern(regexp = "^[a-zA-Z0-9_]+$")
    String username,

    @NotBlank
    @Email
    @Size(max = 254)
    String email,

    @NotBlank
    @Size(min = 8, max = 72)
    String password,

    @NotNull
    @Positive
    Long areaId

) {}