
package com.civiceye.backend.service;

import com.civiceye.backend.entity.ComplaintDetail;
import com.civiceye.backend.enums.ComplaintStatus;
import com.civiceye.backend.repository.ComplaintDetailRepository;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.Instant;
import java.util.List;

@Component
public class ComplaintScheduler {

    private static final Logger logger =
            LoggerFactory.getLogger(ComplaintScheduler.class);

    private final ComplaintDetailRepository detailRepository;
    private final ComplaintService complaintService;

    public ComplaintScheduler(
            ComplaintDetailRepository detailRepository,
            ComplaintService complaintService) {

        this.detailRepository = detailRepository;
        this.complaintService = complaintService;
    }

    @Scheduled(fixedDelay = 60000)
    public void checkExpiredComplaints() {

        List<ComplaintDetail> complaints =
                detailRepository
                        .findByStatusAndVerificationDeadlineLessThanEqual(
                                ComplaintStatus.RESOLUTION_SUBMITTED,
                                Instant.now());

        for (ComplaintDetail complaint : complaints) {

            try {

                complaintService.autoResolve(
                        complaint.getPostId());

            } catch (Exception e) {

                logger.error(
                        "Auto-resolution failed for complaint {}",
                        complaint.getPostId(),
                        e);
            }
        }
    }
}

