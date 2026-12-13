
package com.civiceye.backend.service;

import com.civiceye.backend.dto.*;
import com.civiceye.backend.entity.*;
import com.civiceye.backend.enums.*;
import com.civiceye.backend.repository.*;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.LinkOption;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import java.util.ArrayList;
import java.util.List;

@Service
public class ComplaintService {

    @Value("${app.cloudinary.name:}")
    private String cloudName;

    @Value("${app.upload.dir}")
    private String uploadDir;

    private final ComplaintDetailRepository detailRepository;
    private final ComplaintUpdateRepository updateRepository;
    private final UserRepository userRepository;
    private final RepresentativeProfileRepository representativeRepository;

    public ComplaintService(
            ComplaintDetailRepository detailRepository,
            ComplaintUpdateRepository updateRepository,
            UserRepository userRepository,
            RepresentativeProfileRepository representativeRepository) {

        this.detailRepository = detailRepository;
        this.updateRepository = updateRepository;
        this.userRepository = userRepository;
        this.representativeRepository = representativeRepository;
    }

    // ACKNOWLEDGE COMPLAINT

    @Transactional
    public ComplaintStatusResponse acknowledge(
            Long postId,
            Long userId,
            ComplaintUpdateRequest request) {

        ComplaintDetail complaint = getComplaintForUpdate(postId);

        User representative =
                getAuthorizedRepresentative(userId, complaint);

        requireStatus(complaint, ComplaintStatus.REPORTED);

        complaint.setStatus(ComplaintStatus.ACKNOWLEDGED);

        saveUpdate(
                complaint,
                representative,
                UpdateType.ACKNOWLEDGMENT,
                request.description(),
                validateImages(request.imageUrls())
        );

        return toStatusResponse(complaint);
    }

    // ADD PROGRESS UPDATE

    @Transactional
    public ComplaintStatusResponse addProgress(
            Long postId,
            Long userId,
            ComplaintUpdateRequest request) {

        ComplaintDetail complaint = getComplaintForUpdate(postId);

        User representative =
                getAuthorizedRepresentative(userId, complaint);

        requireStatus(
                complaint,
                ComplaintStatus.REPORTED,
                ComplaintStatus.ACKNOWLEDGED,
                ComplaintStatus.IN_PROGRESS,
                ComplaintStatus.DISPUTED
        );

        complaint.setStatus(ComplaintStatus.IN_PROGRESS);

        saveUpdate(
                complaint,
                representative,
                UpdateType.PROGRESS,
                request.description(),
                validateImages(request.imageUrls())
        );

        return toStatusResponse(complaint);
    }

    // SUBMIT RESOLUTION

    @Transactional
    public ComplaintStatusResponse submitResolution(
            Long postId,
            Long userId,
            ComplaintUpdateRequest request) {

        ComplaintDetail complaint = getComplaintForUpdate(postId);

        User representative =
                getAuthorizedRepresentative(userId, complaint);

        requireStatus(
                complaint,
                ComplaintStatus.REPORTED,
                ComplaintStatus.ACKNOWLEDGED,
                ComplaintStatus.IN_PROGRESS,
                ComplaintStatus.DISPUTED
        );

        List<String> images =
                validateImages(request.imageUrls());

        if (images.isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Resolution evidence image is required");
        }

        Instant now = Instant.now();

        complaint.setStatus(
                ComplaintStatus.RESOLUTION_SUBMITTED);

        complaint.setResolutionSubmittedAt(now);

        complaint.setVerificationDeadline(
                now.plus(7, ChronoUnit.DAYS));

        complaint.setResolvedAt(null);
        complaint.setResolutionMethod(null);

        saveUpdate(
                complaint,
                representative,
                UpdateType.RESOLUTION,
                request.description(),
                images
        );

        return toStatusResponse(complaint);
    }

    // CITIZEN REVIEWS RESOLUTION

    @Transactional
    public ComplaintStatusResponse reviewResolution(
            Long postId,
            Long userId,
            ResolutionReviewRequest request) {

        ComplaintDetail complaint = getComplaintForUpdate(postId);

        User citizen = getActiveUser(userId);

        if (citizen.getRole() != Role.CITIZEN ||
                !complaint.getPost()
                        .getAuthor()
                        .getUserId()
                        .equals(userId)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the original citizen can review resolution");
        }

        requireStatus(
                complaint,
                ComplaintStatus.RESOLUTION_SUBMITTED);

        if (!Instant.now().isBefore(
                complaint.getVerificationDeadline())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Verification deadline has expired");
        }

        String feedback = request.feedback();

        if (request.decision() != ResolutionDecision.ACCEPTED &&
                (feedback == null || feedback.isBlank())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Feedback is required for rejection or partial resolution");
        }

        switch (request.decision()) {

            case ACCEPTED -> {

                complaint.setStatus(ComplaintStatus.RESOLVED);

                complaint.setResolutionMethod(
                        ResolutionMethod.CITIZEN_VERIFIED);

                complaint.setResolvedAt(Instant.now());

                saveUpdate(
                        complaint,
                        citizen,
                        UpdateType.CITIZEN_ACCEPTED,
                        feedback == null || feedback.isBlank()
                                ? "Citizen confirmed resolution"
                                : feedback,
                        List.of()
                );
            }

            case REJECTED -> {

                complaint.setStatus(ComplaintStatus.DISPUTED);

                saveUpdate(
                        complaint,
                        citizen,
                        UpdateType.CITIZEN_REJECTED,
                        feedback,
                        List.of()
                );
            }

            case PARTIAL -> {

                complaint.setStatus(ComplaintStatus.IN_PROGRESS);

                saveUpdate(
                        complaint,
                        citizen,
                        UpdateType.CITIZEN_PARTIAL,
                        feedback,
                        List.of()
                );
            }
        }

        complaint.setVerificationDeadline(null);

        return toStatusResponse(complaint);
    }

    // AUTOMATIC RESOLUTION AFTER SEVEN DAYS

    @Transactional
    public void autoResolve(Long postId) {

        ComplaintDetail complaint =
                detailRepository.findByIdForUpdate(postId)
                        .orElse(null);

        if (complaint == null ||
                complaint.getStatus()
                        != ComplaintStatus.RESOLUTION_SUBMITTED ||
                complaint.getVerificationDeadline() == null ||
                complaint.getVerificationDeadline()
                        .isAfter(Instant.now())) {

            return;
        }

        complaint.setStatus(ComplaintStatus.RESOLVED);

        complaint.setResolutionMethod(
                ResolutionMethod.AUTO_RESOLVED);

        complaint.setResolvedAt(Instant.now());

        complaint.setVerificationDeadline(null);

        saveUpdate(
                complaint,
                null,
                UpdateType.AUTO_RESOLVED,
                "Automatically resolved after seven days without citizen response.",
                List.of()
        );
    }

    // GET COMPLAINT STATUS

    @Transactional(readOnly = true)
    public ComplaintStatusResponse getStatus(Long postId) {

        ComplaintDetail complaint =
                detailRepository.findById(postId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Complaint not found"));

        checkVisibility(complaint);

        return toStatusResponse(complaint);
    }

    // GET COMPLAINT TIMELINE

    @Transactional(readOnly = true)
    public List<ComplaintUpdateResponse> getTimeline(
            Long postId) {

        ComplaintDetail complaint =
                detailRepository.findById(postId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Complaint not found"));

        checkVisibility(complaint);

        return updateRepository
                .findByComplaint_PostIdOrderByCreatedAtAscUpdateIdAsc(
                        postId)
                .stream()
                .map(this::toUpdateResponse)
                .toList();
    }

    // SAVE TIMELINE UPDATE

    private void saveUpdate(
            ComplaintDetail complaint,
            User author,
            UpdateType updateType,
            String description,
            List<String> images) {

        ComplaintUpdate update = new ComplaintUpdate();

        update.setComplaint(complaint);
        update.setAuthor(author);
        update.setUpdateType(updateType);
        update.setDescription(description.trim());
        update.setImageUrls(new ArrayList<>(images));

        updateRepository.save(update);
    }

    // VALIDATE COMPLAINT STATUS

    private void requireStatus(
            ComplaintDetail complaint,
            ComplaintStatus... allowedStatuses) {

        for (ComplaintStatus status : allowedStatuses) {

            if (complaint.getStatus() == status) {
                return;
            }
        }

        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Action not allowed for current complaint status");
    }

    // FIND COMPLAINT WITH DATABASE LOCK

    private ComplaintDetail getComplaintForUpdate(
            Long postId) {

        ComplaintDetail complaint =
                detailRepository.findByIdForUpdate(postId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Complaint not found"));

        checkVisibility(complaint);

        return complaint;
    }

    // CHECK VISIBILITY

    private void checkVisibility(
            ComplaintDetail complaint) {

        if (complaint.getPost().getVisibilityStatus()
                != VisibilityStatus.PUBLISHED) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Complaint not found");
        }
    }

    // CHECK ACTIVE USER

    private User getActiveUser(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"));

        if (user.getAccountStatus() != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Account is not active");
        }

        return user;
    }

    // CHECK REPRESENTATIVE PERMISSIONS

    private User getAuthorizedRepresentative(
            Long userId,
            ComplaintDetail complaint) {

        User user = getActiveUser(userId);

        if (user.getRole() != Role.REPRESENTATIVE) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only approved representatives can perform this action");
        }

        RepresentativeProfile profile =
                representativeRepository.findById(userId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.FORBIDDEN,
                                        "Representative profile not found"));

        Long areaId = complaint.getPost()
                .getArea()
                .getAreaId();

        boolean servesArea = profile.getAreas()
                .stream()
                .anyMatch(area ->
                        area.getAreaId().equals(areaId));

        if (!servesArea) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Representative does not serve this area");
        }

        return user;
    }

    // VALIDATE IMAGE URLS

    private List<String> validateImages(
            List<String> imageUrls) {

        if (imageUrls == null || imageUrls.isEmpty()) {
            return new ArrayList<>();
        }

        if (imageUrls.size() > 5) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Maximum five images allowed");
        }

        Path directory = Path.of(uploadDir)
                .toAbsolutePath()
                .normalize();

        for (String url : imageUrls) {
            if (ImageService.isCloudUrl(url, cloudName)) continue;

            if (url == null || !url.matches(
                    "/uploads/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\\.png")) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid image URL");
            }

            Path file = directory.resolve(
                    url.substring("/uploads/".length()))
                    .normalize();

            if (!file.startsWith(directory) ||
                    !Files.isRegularFile(
                            file, LinkOption.NOFOLLOW_LINKS)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Image not found");
            }
        }

        return new ArrayList<>(imageUrls);
    }

    // STATUS RESPONSE

    private ComplaintStatusResponse toStatusResponse(
            ComplaintDetail complaint) {

        return new ComplaintStatusResponse(
                complaint.getPostId(),
                complaint.getStatus(),
                complaint.getResolutionMethod(),
                complaint.getResolutionSubmittedAt(),
                complaint.getVerificationDeadline(),
                complaint.getResolvedAt()
        );
    }

    // TIMELINE RESPONSE

    private ComplaintUpdateResponse toUpdateResponse(
            ComplaintUpdate update) {

        User author = update.getAuthor();

        return new ComplaintUpdateResponse(
                update.getUpdateId(),
                update.getComplaint().getPostId(),

                author == null ? null : author.getUserId(),
                author == null ? "System" : author.getFullName(),
                author == null ? null : author.getRole(),

                update.getUpdateType(),
                update.getDescription(),

                List.copyOf(update.getImageUrls()),

                update.getCreatedAt()
        );
    }
}
