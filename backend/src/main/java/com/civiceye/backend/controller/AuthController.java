package com.civiceye.backend.controller;

import com.civiceye.backend.dto.*;
import com.civiceye.backend.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/signup/citizen")
    public ResponseEntity<SignupResponse> registerCitizen(
            @Valid @RequestBody CitizenSignupRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(authService.registerCitizen(request));
    }

    @PostMapping("/signup/representative")
    public ResponseEntity<SignupResponse> registerRepresentative(
            @Valid @RequestBody RepresentativeSignupRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(authService.registerRepresentative(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok(
                authService.login(request)
        );
    }
}