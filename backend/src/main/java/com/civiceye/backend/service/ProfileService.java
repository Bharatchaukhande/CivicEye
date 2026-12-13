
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

import java.util.Comparator;
import java.util.List;

@Service
public class ProfileService {

    @Value("${app.cloudinary.name:}")
    private String cloudName;

    @Value("${app.upload.dir}")
    private String uploadDir;

    private final UserRepository userRepository;
    private final CitizenProfileRepository citizenRepository;
    private final RepresentativeProfileRepository representativeRepository;
    private final PostRepository postRepository;
    private final ComplaintDetailRepository detailRepository;
    private final ComplaintTagRepository tagRepository;
    private final AreaRepository areaRepository;

    public ProfileService(
            UserRepository userRepository,
            CitizenProfileRepository citizenRepository,
            RepresentativeProfileRepository representativeRepository,
            PostRepository postRepository,
            ComplaintDetailRepository detailRepository,
            ComplaintTagRepository tagRepository,
            AreaRepository areaRepository) {

        this.userRepository = userRepository;
        this.citizenRepository = citizenRepository;
        this.representativeRepository = representativeRepository;
        this.postRepository = postRepository;
        this.detailRepository = detailRepository;
        this.tagRepository = tagRepository;
        this.areaRepository = areaRepository;
    }

    // GET PUBLIC PROFILE

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(Long userId) {

        User user = getPublicUser(userId);

        return toProfileResponse(user);
    }

    // GET PROFILE BY USERNAME

    @Transactional(readOnly = true)
    public ProfileResponse getProfileByUsername(
            String username) {

        User user = userRepository
                .findByUsername(
                        username.trim()
                                .toLowerCase(java.util.Locale.ROOT))
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"));

        checkPublicUser(user);

        return toProfileResponse(user);
    }

    // UPDATE OWN PROFILE

    @Transactional
    public ProfileResponse updateProfile(
            Long userId,
            UpdateProfileRequest request) {

        User user = getPublicUser(userId);

        String imageUrl = validateImage(
                request.profileImageUrl());

        user.setFullName(request.fullName().trim());

        if (user.getRole() == Role.CITIZEN) {

            CitizenProfile profile = citizenRepository
                    .findById(userId)
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Citizen profile not found"));

            profile.setBio(request.bio());
            profile.setProfileImageUrl(imageUrl);

            citizenRepository.save(profile);

        } else {

            RepresentativeProfile profile =
                    representativeRepository
                            .findById(userId)
                            .orElseThrow(() ->
                                    new ResponseStatusException(
                                            HttpStatus.NOT_FOUND,
                                            "Representative profile not found"));

            profile.setBio(request.bio());
            profile.setProfileImageUrl(imageUrl);

            representativeRepository.save(profile);
        }

        userRepository.save(user);

        return toProfileResponse(user);
    }

    // GET USER POSTS

    @Transactional(readOnly = true)
    public List<ProfilePostResponse> getUserPosts(
            Long userId,
            PostType postType) {

        getPublicUser(userId);

        return postRepository
                .findByAuthor_UserIdAndVisibilityStatusOrderByCreatedAtDesc(
                        userId,
                        VisibilityStatus.PUBLISHED)
                .stream()
                .filter(post ->
                        postType == null ||
                        post.getPostType() == postType)
                .map(this::toPostResponse)
                .toList();
    }

    // FIND REPRESENTATIVES BY AREA

    @Transactional(readOnly = true)
    public List<ProfileResponse> findRepresentatives(
            Long areaId) {

        if (!areaRepository.existsById(areaId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Area not found");
        }

        return representativeRepository
                .findActiveByArea(
                        areaId,
                        AccountStatus.ACTIVE,
                        Role.REPRESENTATIVE)
                .stream()
                .map(profile ->
                        toProfileResponse(profile.getUser()))
                .toList();
    }

    // GET COMPLAINTS TAGGED TO REPRESENTATIVE

    @Transactional(readOnly = true)
    public List<ProfilePostResponse> getTaggedComplaints(
            Long userId) {

        User user = getPublicUser(userId);

        if (user.getRole() != Role.REPRESENTATIVE) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "User is not a representative");
        }

        return tagRepository
                .findByRepresentative_UserId(userId)
                .stream()
                .map(tag -> tag.getComplaint().getPost())
                .filter(post ->
                        post.getVisibilityStatus()
                                == VisibilityStatus.PUBLISHED)
                .sorted(Comparator.comparing(
                        Post::getCreatedAt).reversed())
                .map(this::toPostResponse)
                .toList();
    }

    // GET PUBLIC USER

    private User getPublicUser(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"));

        checkPublicUser(user);

        return user;
    }

    // CHECK PUBLIC PROFILE ACCESS

    private void checkPublicUser(User user) {

        if (user.getAccountStatus()
                != AccountStatus.ACTIVE ||
                user.getRole() == Role.ADMIN) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Public profile not found");
        }
    }

    // VALIDATE PROFILE IMAGE

    private String validateImage(String url) {

        if (url == null || url.isBlank()) {
            return null;
        }

        if (ImageService.isCloudUrl(url, cloudName)) return url;

        if (!url.matches(
                "/uploads/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\\.png")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid profile image URL");
        }

        Path directory = Path.of(uploadDir)
                .toAbsolutePath()
                .normalize();

        Path file = directory.resolve(
                url.substring("/uploads/".length()))
                .normalize();

        if (!file.startsWith(directory) ||
                !Files.isRegularFile(
                        file, LinkOption.NOFOLLOW_LINKS)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Profile image not found");
        }

        return url;
    }

    // CONVERT USER TO PROFILE RESPONSE

    private ProfileResponse toProfileResponse(User user) {

        if (user.getRole() == Role.CITIZEN) {

            CitizenProfile profile = citizenRepository
                    .findById(user.getUserId())
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Citizen profile not found"));

            return new ProfileResponse(

                    user.getUserId(),
                    user.getFullName(),
                    user.getUsername(),
                    user.getRole(),

                    profile.getBio(),
                    profile.getProfileImageUrl(),

                    profile.getArea().getAreaId(),
                    profile.getArea().getName(),

                    null,
                    null,
                    null,

                    List.of(),

                    user.getCreatedAt()
            );
        }

        RepresentativeProfile profile =
                representativeRepository
                        .findById(user.getUserId())
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Representative profile not found"));

        List<LocationResponse> assignedAreas =
                profile.getAreas()
                        .stream()
                        .sorted(Comparator.comparing(
                                Area::getName))
                        .map(area -> new LocationResponse(
                                area.getAreaId(),
                                area.getName()))
                        .toList();

        return new ProfileResponse(

                user.getUserId(),
                user.getFullName(),
                user.getUsername(),
                user.getRole(),

                profile.getBio(),
                profile.getProfileImageUrl(),

                null,
                null,

                profile.getDesignation(),
                profile.getPoliticalParty(),
                profile.getOfficialProfileUrl(),

                assignedAreas,

                user.getCreatedAt()
        );
    }

    // CONVERT POST TO PROFILE POST RESPONSE

    private ProfilePostResponse toPostResponse(Post post) {

        ComplaintStatus status = null;

        if (post.getPostType() == PostType.COMPLAINT) {

            status = detailRepository
                    .findById(post.getPostId())
                    .map(ComplaintDetail::getStatus)
                    .orElse(null);
        }

        return new ProfilePostResponse(

                post.getPostId(),
                post.getAuthor().getUserId(),
                post.getAuthor().getFullName(),

                post.getTitle(),
                post.getDescription(),

                post.getPostType(),
                status,

                post.getArea().getAreaId(),
                post.getArea().getName(),

                List.copyOf(post.getImageUrls()),

                post.getCreatedAt()
        );
    }
}
