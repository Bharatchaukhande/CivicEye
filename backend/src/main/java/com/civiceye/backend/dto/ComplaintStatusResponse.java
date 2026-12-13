package com.civiceye.backend.dto;

import com.civiceye.backend.enums.ComplaintStatus;
import com.civiceye.backend.enums.ResolutionMethod;

import java.time.Instant;

public record ComplaintStatusResponse(

        Long complaintId,
        ComplaintStatus status,
        ResolutionMethod resolutionMethod,

        Instant resolutionSubmittedAt,
        Instant verificationDeadline,
        Instant resolvedAt

) {}