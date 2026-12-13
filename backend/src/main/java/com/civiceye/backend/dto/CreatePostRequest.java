
package com.civiceye.backend.dto;

import jakarta.validation.constraints.*;
import java.util.List;

public record CreatePostRequest(

        @NotBlank
        @Size(max = 250)
        String title,

        @NotBlank
        @Size(max = 10000)
        String description,

        @NotNull
        @Positive
        Long areaId,

        @Size(max = 5)
        List<@NotBlank @Size(max = 500) String> imageUrls

) {}
