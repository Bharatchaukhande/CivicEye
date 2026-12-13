
package com.civiceye.backend.controller;

import com.civiceye.backend.dto.*;
import com.civiceye.backend.service.PostService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @PostMapping
    public ResponseEntity<PostResponse> createPost(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreatePostRequest request) {

        Long userId = Long.valueOf(jwt.getSubject());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(postService.createPost(userId, request));
    }

    @PostMapping("/complaints")
    public ResponseEntity<PostResponse> createComplaint(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreateComplaintRequest request) {

        Long userId = Long.valueOf(jwt.getSubject());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(postService.createComplaint(userId, request));
    }

    @PatchMapping("/{postId}")
    public PostResponse editPost(@AuthenticationPrincipal Jwt jwt, @PathVariable Long postId,
                                 @Valid @RequestBody EditPostRequest request) {
        return postService.editPost(Long.valueOf(jwt.getSubject()), postId, request);
    }

    @DeleteMapping("/{postId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePost(@AuthenticationPrincipal Jwt jwt, @PathVariable Long postId) {
        postService.deletePost(Long.valueOf(jwt.getSubject()), postId);
    }

    @GetMapping
    public List<PostResponse> getPosts(
            @RequestParam(required = false) Long areaId) {

        return postService.getPosts(areaId);
    }

    @GetMapping("/{postId}")
    public PostResponse getPost(
            @PathVariable Long postId) {

        return postService.getPost(postId);
    }

    @GetMapping("/categories")
    public List<CategoryResponse> getCategories() {

        return postService.getCategories();
    }
}

