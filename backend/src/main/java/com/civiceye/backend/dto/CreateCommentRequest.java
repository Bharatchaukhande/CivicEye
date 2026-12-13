package com.civiceye.backend.dto;

import jakarta.validation.constraints.*;

public record CreateCommentRequest(

        @NotBlank
        @Size(max = 2000)
        String content,

        @Positive
        Long parentCommentId

) {}