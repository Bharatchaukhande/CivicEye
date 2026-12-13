
package com.civiceye.backend.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.Set;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Set<String> SAFE_MESSAGES = Set.of(
            "Email already registered",
            "Username already taken",
            "Invalid email or password",
            "Account is not active",
            "Your account is pending admin approval",
            "Invalid area",
            "One or more areas are invalid",
            "Password exceeds 72 bytes"
    );

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleStatusException(
            ResponseStatusException ex) {

        int status = ex.getStatusCode().value();

        String reason = ex.getReason();

        HttpStatus httpStatus = HttpStatus.resolve(status);

        String error = httpStatus != null
                ? httpStatus.getReasonPhrase()
                : "Request failed";

        String message = error;

        if (reason != null && SAFE_MESSAGES.contains(reason)) {
            message = reason;
        }

        return ResponseEntity
                .status(status)
                .body(Map.of(
                        "status", status,
                        "error", error,
                        "message", message
                ));
    }
}
