package com.civiceye.backend.controller;

import com.civiceye.backend.dto.AdminUserResponse;
import com.civiceye.backend.service.AdminService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/users/pending")
    public List<AdminUserResponse> getPendingUsers() {

        return adminService.getPendingUsers();
    }

    @PatchMapping("/users/{userId}/approve")
    public AdminUserResponse approveUser(
            @PathVariable Long userId) {

        return adminService.approveUser(userId);
    }

    @PatchMapping("/users/{userId}/suspend")
    public AdminUserResponse suspendUser(
            @PathVariable Long userId) {

        return adminService.suspendUser(userId);
    }
}