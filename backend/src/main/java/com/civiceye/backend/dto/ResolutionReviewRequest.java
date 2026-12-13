package com.civiceye.backend.dto;

import com.civiceye.backend.enums.ResolutionDecision;
import jakarta.validation.constraints.*;

public record ResolutionReviewRequest(

        @NotNull
        ResolutionDecision decision,

        @Size(max = 2000)
        String feedback

) {}