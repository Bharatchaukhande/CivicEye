package com.civiceye.backend.controller;

import com.civiceye.backend.dto.*;
import com.civiceye.backend.service.CommentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts/{postId}/comments")
public class CommentController {

    private final CommentService commentService;

    public CommentController(
            CommentService commentService) {

        this.commentService = commentService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CommentResponse createComment(
            @PathVariable Long postId,
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreateCommentRequest request) {

        return commentService.createComment(
                postId,
                Long.valueOf(jwt.getSubject()),
                request
        );
    }

    @GetMapping
    public List<CommentResponse> getComments(
            @PathVariable Long postId) {

        return commentService.getComments(postId);
    }

    @PatchMapping("/{commentId}")
    public CommentResponse editComment(
            @PathVariable Long postId,
            @PathVariable Long commentId,
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody EditCommentRequest request) {

        return commentService.editComment(
                postId,
                commentId,
                Long.valueOf(jwt.getSubject()),
                request
        );
    }

    @DeleteMapping("/{commentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteComment(
            @PathVariable Long postId,
            @PathVariable Long commentId,
            @AuthenticationPrincipal Jwt jwt) {

        commentService.deleteComment(
                postId,
                commentId,
                Long.valueOf(jwt.getSubject())
        );
    }

    @GetMapping("/count")
    public CommentCountResponse getCommentCount(
            @PathVariable Long postId) {

        return commentService.getCommentCount(postId);
    }
}