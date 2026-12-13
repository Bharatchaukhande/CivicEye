package com.civiceye.backend.dto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
public record EditPostRequest(@NotBlank @Size(max=250) String title,
                              @NotBlank @Size(max=10000) String description) {}
