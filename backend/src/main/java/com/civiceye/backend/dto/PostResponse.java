
package com.civiceye.backend.dto;

import com.civiceye.backend.enums.*;

import java.time.Instant;
import java.util.List;

public record PostResponse(

        Long postId,
        Long authorId,
        String authorName,
        String username,
        Role authorRole,

        String title,
        String description,
        PostType postType,

        Long areaId,
        String areaName,

        Long categoryId,
        String categoryName,
        ComplaintStatus complaintStatus,

        String severity,
        Double latitude,
        Double longitude,
        String locationAddress,

        List<Long> taggedRepresentativeIds,

        List<String> imageUrls,

        Instant createdAt,
        Instant updatedAt

) {}
