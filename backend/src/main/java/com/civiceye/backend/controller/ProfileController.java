
package com.civiceye.backend.controller;

import com.civiceye.backend.dto.*;
import com.civiceye.backend.enums.PostType;
import com.civiceye.backend.service.ProfileService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/profiles")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(
            ProfileService profileService) {

        this.profileService = profileService;
    }

    @GetMapping("/{userId}")
    public ProfileResponse getProfile(
            @PathVariable Long userId) {

        return profileService.getProfile(userId);
    }

    @GetMapping("/username/{username}")
    public ProfileResponse getProfileByUsername(
            @PathVariable String username) {

        return profileService.getProfileByUsername(username);
    }

    @PutMapping("/me")
    public ProfileResponse updateProfile(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UpdateProfileRequest request) {

        return profileService.updateProfile(
                Long.valueOf(jwt.getSubject()),
                request
        );
    }

    @GetMapping("/{userId}/posts")
    public List<ProfilePostResponse> getUserPosts(
            @PathVariable Long userId,
            @RequestParam(required = false) PostType postType) {

        return profileService.getUserPosts(
                userId,
                postType
        );
    }

    @GetMapping("/representatives")
    public List<ProfileResponse> findRepresentatives(
            @RequestParam Long areaId) {

        return profileService.findRepresentatives(areaId);
    }

    @GetMapping("/{userId}/tagged-complaints")
    public List<ProfilePostResponse> getTaggedComplaints(
            @PathVariable Long userId) {

        return profileService.getTaggedComplaints(userId);
    }
}
