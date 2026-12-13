
package com.civiceye.backend.dto;

import jakarta.validation.constraints.*;

import java.util.Set;
import java.util.List;

public record CreateComplaintRequest(

        @NotBlank
        @Size(max = 250)
        String title,

        @NotBlank
        @Size(max = 10000)
        String description,

        @NotNull
        @Positive
        Long areaId,

        @NotNull
        @Positive
        Long categoryId,

        @Size(max = 30)
        String severity,

        @DecimalMin("-90.0")
        @DecimalMax("90.0")
        Double latitude,

        @DecimalMin("-180.0")
        @DecimalMax("180.0")
        Double longitude,

        @Size(max = 500)
        String locationAddress,

        @Size(max = 10)
        Set<@NotNull @Positive Long> representativeIds,

        @Size(max = 5)
        List<@NotBlank @Size(max = 500) String> imageUrls

) {}
