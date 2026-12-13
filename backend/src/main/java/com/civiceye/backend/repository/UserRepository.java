package com.civiceye.backend.repository;

import com.civiceye.backend.entity.User;
import com.civiceye.backend.enums.AccountStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

public interface UserRepository
        extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByUsername(String username);

    boolean existsByEmail(String email);

    boolean existsByUsername(String username);

    List<User> findByAccountStatus(AccountStatus accountStatus);
}