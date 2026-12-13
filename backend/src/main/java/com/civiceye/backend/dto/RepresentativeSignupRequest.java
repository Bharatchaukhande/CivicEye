package com.civiceye.backend.dto;

import jakarta.validation.constraints.*;
import java.util.Set;

public record RepresentativeSignupRequest(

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

    @NotBlank
    @Size(max = 100)
    String designation,

    @Size(max = 100)
    String politicalParty,

    @Size(max = 1000)
    String bio,

    @Size(max = 1000)
    String officialProfileUrl,

    @NotEmpty
    Set<@NotNull @Positive Long> areaIds

) {}
