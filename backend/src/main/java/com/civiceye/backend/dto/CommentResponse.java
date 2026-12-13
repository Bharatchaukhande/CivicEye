package com.civiceye.backend.dto;

import com.civiceye.backend.enums.Role;
import java.time.Instant;

public record CommentResponse(

        Long commentId,
        Long postId,
        Long parentCommentId,

        Long authorId,
        String authorName,
        String username,
        Role authorRole,

        String content,
        boolean deleted,

        Instant createdAt,
        Instant updatedAt

) {}