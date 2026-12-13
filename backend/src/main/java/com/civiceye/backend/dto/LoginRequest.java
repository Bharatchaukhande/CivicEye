package com.civiceye.backend.dto;

import jakarta.validation.constraints.*;

public record LoginRequest(

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email address")
    String email,

    @NotBlank(message = "Password is required")
    String password

) {}