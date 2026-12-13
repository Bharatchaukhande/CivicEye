package com.civiceye.backend.dto;

import jakarta.validation.constraints.*;

public record EditCommentRequest(

        @NotBlank
        @Size(max = 2000)
        String content

) {}