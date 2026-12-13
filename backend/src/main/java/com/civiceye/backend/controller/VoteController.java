package com.civiceye.backend.controller;

import com.civiceye.backend.dto.*;
import com.civiceye.backend.service.VoteService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/posts/{postId}/votes")
public class VoteController {

    private final VoteService voteService;

    public VoteController(VoteService voteService) {
        this.voteService = voteService;
    }

    @PostMapping
    public VoteResponse vote(
            @PathVariable Long postId,
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody VoteRequest request) {

        return voteService.vote(
                postId,
                Long.valueOf(jwt.getSubject()),
                request
        );
    }

    @GetMapping
    public VoteResponse getVotes(
            @PathVariable Long postId,
            @AuthenticationPrincipal Jwt jwt) {

        Long userId = jwt == null
                ? null
                : Long.valueOf(jwt.getSubject());

        return voteService.getVotes(postId, userId);
    }
}