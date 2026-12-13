package com.civiceye.backend.dto;

import jakarta.validation.constraints.*;
import java.util.List;

public record ComplaintUpdateRequest(

        @NotBlank
        @Size(max = 5000)
        String description,

        @Size(max = 5)
        List<@NotBlank @Size(max = 500) String> imageUrls

) {}