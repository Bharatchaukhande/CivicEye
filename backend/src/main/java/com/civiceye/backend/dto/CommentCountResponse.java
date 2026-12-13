package com.civiceye.backend.dto;

public record CommentCountResponse(

        Long postId,
        long commentCount

) {}