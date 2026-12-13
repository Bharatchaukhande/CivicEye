package com.civiceye.backend.service;

import com.civiceye.backend.dto.AdminUserResponse;
import com.civiceye.backend.entity.User;
import com.civiceye.backend.enums.*;
import com.civiceye.backend.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final CitizenProfileRepository citizenRepository;
    private final RepresentativeProfileRepository representativeRepository;

    public AdminService(
            UserRepository userRepository,
            CitizenProfileRepository citizenRepository,
            RepresentativeProfileRepository representativeRepository) {

        this.userRepository = userRepository;
        this.citizenRepository = citizenRepository;
        this.representativeRepository = representativeRepository;
    }

    @Transactional(readOnly = true)
    public List<AdminUserResponse> getPendingUsers() {

        return userRepository
                .findByAccountStatus(AccountStatus.PENDING)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public AdminUserResponse approveUser(Long userId) {

        User user = findUser(userId);

        if (user.getAccountStatus() != AccountStatus.PENDING
                || user.getRole() == Role.ADMIN) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Account cannot be approved"
            );
        }

        if (user.getRole() == Role.CITIZEN
                && !citizenRepository.existsById(userId)) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Citizen profile missing"
            );
        }

        if (user.getRole() == Role.REPRESENTATIVE
                && !representativeRepository.existsById(userId)) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Representative profile missing"
            );
        }

        user.setAccountStatus(AccountStatus.ACTIVE);

        return toResponse(userRepository.save(user));
    }

    @Transactional
    public AdminUserResponse suspendUser(Long userId) {

        User user = findUser(userId);

        if (user.getRole() == Role.ADMIN
                || user.getAccountStatus() != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Account cannot be suspended"
            );
        }

        user.setAccountStatus(AccountStatus.SUSPENDED);

        return toResponse(userRepository.save(user));
    }

    private User findUser(Long userId) {

        return userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "User not found"
                ));
    }

    private AdminUserResponse toResponse(User user) {

        var profile = representativeRepository
                .findById(user.getUserId())
                .orElse(null);

        return new AdminUserResponse(
            user.getUserId(),
            user.getFullName(),
            user.getUsername(),
            user.getEmail(),
            user.getRole(),
            user.getAccountStatus(),
            profile == null ? null : profile.getDesignation(),
            profile == null ? null : profile.getPoliticalParty(),
            profile == null ? null : profile.getOfficialProfileUrl(),
            profile == null ? List.of() :
                profile.getAreas().stream()
                    .map(area -> area.getAreaId())
                    .toList()
        );
    }
}
