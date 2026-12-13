package com.civiceye.backend.service;

import com.civiceye.backend.dto.*;
import com.civiceye.backend.entity.*;
import com.civiceye.backend.enums.*;
import com.civiceye.backend.repository.*;
import com.civiceye.backend.security.JwtService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.Locale;
import java.util.List;
import java.util.HashSet;
import java.nio.charset.StandardCharsets;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AreaRepository areaRepository;
    private final CitizenProfileRepository citizenProfileRepository;
    private final RepresentativeProfileRepository representativeProfileRepository;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AreaRepository areaRepository,
            CitizenProfileRepository citizenProfileRepository,
            RepresentativeProfileRepository representativeProfileRepository) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.areaRepository = areaRepository;
        this.citizenProfileRepository = citizenProfileRepository;
        this.representativeProfileRepository = representativeProfileRepository;
    }


    // CITIZEN SIGNUP

    @Transactional
    public SignupResponse registerCitizen(
            CitizenSignupRequest request) {

        Area area = areaRepository.findById(request.areaId())
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid area"
                ));

        User user = createUser(
                request.fullName(),
                request.username(),
                request.email(),
                request.password(),
                Role.CITIZEN
        );

        CitizenProfile profile = new CitizenProfile();

        profile.setUser(user);
        profile.setArea(area);

        citizenProfileRepository.save(profile);

        return buildSignupResponse(user);
    }


    // REPRESENTATIVE SIGNUP

    @Transactional
    public SignupResponse registerRepresentative(
            RepresentativeSignupRequest request) {

        List<Area> areas = areaRepository
                .findAllById(request.areaIds());

        if (areas.size() != request.areaIds().size()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "One or more areas are invalid"
            );
        }

        User user = createUser(
                request.fullName(),
                request.username(),
                request.email(),
                request.password(),
                Role.REPRESENTATIVE
        );

        RepresentativeProfile profile =
                new RepresentativeProfile();

        profile.setUser(user);
        profile.setDesignation(request.designation().trim());
        profile.setPoliticalParty(request.politicalParty());
        profile.setBio(request.bio());
        profile.setOfficialProfileUrl(request.officialProfileUrl());
        profile.setAreas(new HashSet<>(areas));

        representativeProfileRepository.save(profile);

        return buildSignupResponse(user);
    }


    // COMMON USER CREATION

    private User createUser(
            String fullName,
            String username,
            String email,
            String password,
            Role role) {

        email = email.trim().toLowerCase(Locale.ROOT);
        username = username.trim().toLowerCase(Locale.ROOT);

        if (java.util.Set.of("admin@civiceye.com", "rep@civiceye.com").contains(email) || userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Email already registered"
            );
        }

        if (java.util.Set.of("admin", "demo_rep").contains(username) || userRepository.existsByUsername(username)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Username already taken"
            );
        }

        if (password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Password exceeds 72 bytes"
            );
        }

        User user = new User();

        user.setFullName(fullName.trim());
        user.setUsername(username);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        user.setEmailVerified(false);
        user.setAccountStatus(role == Role.CITIZEN ? AccountStatus.ACTIVE : AccountStatus.PENDING);

        return userRepository.save(user);
    }


    // COMMON SIGNUP RESPONSE

    private SignupResponse buildSignupResponse(User user) {

        return new SignupResponse(
                user.getUserId(),
                user.getUsername(),
                user.getRole(),
                user.getAccountStatus(),
                user.getRole() == Role.CITIZEN
                    ? "Registration successful. You can log in now."
                    : "Registration successful. Verification pending."
        );
    }


    // LOGIN

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {

        String email = request.email()
                .trim().toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid email or password"
                ));

        if (request.password()
                .getBytes(StandardCharsets.UTF_8).length > 72
                || !passwordEncoder.matches(
                    request.password(),
                    user.getPasswordHash())) {

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid email or password"
            );
        }

       if (user.getAccountStatus() == AccountStatus.PENDING) {
    throw new ResponseStatusException(
        HttpStatus.FORBIDDEN,
        "Your account is pending admin approval"
    );
}

if (user.getAccountStatus() != AccountStatus.ACTIVE) {
    throw new ResponseStatusException(
        HttpStatus.FORBIDDEN,
        "Account is not active"
    );
}

        String token = jwtService.generateToken(user);

        return new AuthResponse(
                user.getUserId(),
                user.getFullName(),
                user.getUsername(),
                user.getRole(),
                token
        );
    }
}