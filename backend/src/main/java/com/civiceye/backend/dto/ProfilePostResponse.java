package com.civiceye.backend.dto;

import com.civiceye.backend.enums.PostType;
import com.civiceye.backend.enums.ComplaintStatus;

import java.time.Instant;
import java.util.List;

public record ProfilePostResponse(

        Long postId,
        Long authorId,
        String authorName,

        String title,
        String description,

        PostType postType,
        ComplaintStatus complaintStatus,

        Long areaId,
        String areaName,

        List<String> imageUrls,

        Instant createdAt

) {}
