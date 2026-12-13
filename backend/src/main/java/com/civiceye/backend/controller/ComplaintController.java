
package com.civiceye.backend.controller;

import com.civiceye.backend.dto.*;
import com.civiceye.backend.service.ComplaintService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(
            ComplaintService complaintService) {

        this.complaintService = complaintService;
    }

    @PostMapping("/{postId}/acknowledge")
    public ComplaintStatusResponse acknowledge(
            @PathVariable Long postId,
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ComplaintUpdateRequest request) {

        return complaintService.acknowledge(
                postId,
                Long.valueOf(jwt.getSubject()),
                request
        );
    }

    @PostMapping("/{postId}/progress")
    public ComplaintStatusResponse addProgress(
            @PathVariable Long postId,
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ComplaintUpdateRequest request) {

        return complaintService.addProgress(
                postId,
                Long.valueOf(jwt.getSubject()),
                request
        );
    }

    @PostMapping("/{postId}/resolve")
    public ComplaintStatusResponse submitResolution(
            @PathVariable Long postId,
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ComplaintUpdateRequest request) {

        return complaintService.submitResolution(
                postId,
                Long.valueOf(jwt.getSubject()),
                request
        );
    }

    @PostMapping("/{postId}/review")
    public ComplaintStatusResponse reviewResolution(
            @PathVariable Long postId,
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ResolutionReviewRequest request) {

        return complaintService.reviewResolution(
                postId,
                Long.valueOf(jwt.getSubject()),
                request
        );
    }

    @GetMapping("/{postId}/status")
    public ComplaintStatusResponse getStatus(
            @PathVariable Long postId) {

        return complaintService.getStatus(postId);
    }

    @GetMapping("/{postId}/timeline")
    public List<ComplaintUpdateResponse> getTimeline(
            @PathVariable Long postId) {

        return complaintService.getTimeline(postId);
    }
}

