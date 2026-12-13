package com.civiceye.backend.dto;

import com.civiceye.backend.enums.Role;
import com.civiceye.backend.enums.UpdateType;

import java.time.Instant;
import java.util.List;

public record ComplaintUpdateResponse(

        Long updateId,
        Long complaintId,

        Long authorId,
        String authorName,
        Role authorRole,

        UpdateType updateType,
        String description,

        List<String> imageUrls,

        Instant createdAt

) {}