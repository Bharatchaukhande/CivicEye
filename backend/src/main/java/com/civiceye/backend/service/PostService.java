
package com.civiceye.backend.service;

import com.civiceye.backend.dto.*;
import com.civiceye.backend.entity.*;
import com.civiceye.backend.enums.*;
import com.civiceye.backend.repository.*;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Service
public class PostService {

    @Value("${app.cloudinary.name:}")
    private String cloudName;

    @Value("${app.upload.dir}")
    private String uploadDir;

    private final PostRepository postRepository;
    private final UserRepository userRepository;
    private final AreaRepository areaRepository;
    private final ComplaintCategoryRepository categoryRepository;
    private final ComplaintDetailRepository detailRepository;
    private final ComplaintTagRepository tagRepository;
    private final RepresentativeProfileRepository representativeRepository;

    public PostService(
            PostRepository postRepository,
            UserRepository userRepository,
            AreaRepository areaRepository,
            ComplaintCategoryRepository categoryRepository,
            ComplaintDetailRepository detailRepository,
            ComplaintTagRepository tagRepository,
            RepresentativeProfileRepository representativeRepository) {

        this.postRepository = postRepository;
        this.userRepository = userRepository;
        this.areaRepository = areaRepository;
        this.categoryRepository = categoryRepository;
        this.detailRepository = detailRepository;
        this.tagRepository = tagRepository;
        this.representativeRepository = representativeRepository;
    }

    // ==========================================
    // CREATE REGULAR POST
    // ==========================================

    @Transactional
    public PostResponse createPost(
            Long userId, CreatePostRequest request) {

        User user = getActiveUser(userId);

        if (user.getRole() != Role.CITIZEN &&
                user.getRole() != Role.REPRESENTATIVE) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only citizens and representatives can create posts");
        }

        Area area = getArea(request.areaId());

        Post post = new Post();

        post.setAuthor(user);
        post.setTitle(request.title().trim());
        post.setDescription(request.description().trim());
        post.setArea(area);
        post.setPostType(PostType.REGULAR);

        post.setImageUrls(
                validateImages(request.imageUrls()));

        postRepository.save(post);

        return toResponse(post);
    }

    // ==========================================
    // CREATE COMPLAINT
    // ==========================================

    @Transactional
    public PostResponse createComplaint(
            Long userId, CreateComplaintRequest request) {

        User user = getActiveUser(userId);

        if (user.getRole() != Role.CITIZEN) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only citizens can create complaints");
        }

        Area area = getArea(request.areaId());

        ComplaintCategory category = categoryRepository
                .findById(request.categoryId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Invalid complaint category"));

        // Validate GPS coordinates

        if ((request.latitude() == null) !=
                (request.longitude() == null)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Latitude and longitude must be provided together");
        }

        // Validate representative IDs

        Set<Long> representativeIds =
                request.representativeIds() == null
                        ? Set.of()
                        : request.representativeIds();

        List<RepresentativeProfile> representatives =
                representativeRepository.findAllById(
                        representativeIds);

        if (representatives.size() != representativeIds.size()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid representative ID");
        }

        // Check representative approval and area

        for (RepresentativeProfile representative : representatives) {

            User representativeUser = representative.getUser();

            if (representativeUser.getAccountStatus()
                    != AccountStatus.ACTIVE ||
                    representativeUser.getRole()
                            != Role.REPRESENTATIVE) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Representative is not approved");
            }

            boolean servesArea = representative.getAreas()
                    .stream()
                    .anyMatch(a -> a.getAreaId()
                            .equals(request.areaId()));

            if (!servesArea) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Representative does not serve this area");
            }
        }

        // Save common post information

        Post post = new Post();

        post.setAuthor(user);
        post.setTitle(request.title().trim());
        post.setDescription(request.description().trim());
        post.setArea(area);
        post.setPostType(PostType.COMPLAINT);

        post.setImageUrls(
                validateImages(request.imageUrls()));

        postRepository.save(post);

        // Save complaint details

        ComplaintDetail detail = new ComplaintDetail();

        detail.setPost(post);
        detail.setCategory(category);
        detail.setStatus(ComplaintStatus.REPORTED);
        detail.setSeverity(request.severity());
        detail.setLatitude(request.latitude());
        detail.setLongitude(request.longitude());
        detail.setLocationAddress(request.locationAddress());

        detailRepository.save(detail);

        // Save representative tags

        for (RepresentativeProfile representative : representatives) {

            ComplaintTag tag = new ComplaintTag();

            tag.setComplaint(detail);
            tag.setRepresentative(representative);

            tagRepository.save(tag);
        }

        return toResponse(post);
    }

    // ==========================================
    // GET ALL PUBLISHED POSTS
    // ==========================================

    @Transactional(readOnly = true)
    public List<PostResponse> getPosts(Long areaId) {

        List<Post> posts;

        if (areaId == null) {

            posts = postRepository
                    .findByVisibilityStatusOrderByCreatedAtDesc(
                            VisibilityStatus.PUBLISHED);

        } else {

            posts = postRepository
                    .findByArea_AreaIdAndVisibilityStatusOrderByCreatedAtDesc(
                            areaId,
                            VisibilityStatus.PUBLISHED);
        }

        return posts.stream()
                .map(this::toResponse)
                .toList();
    }

    // ==========================================
    // GET SINGLE POST
    // ==========================================

    @Transactional(readOnly = true)
    public PostResponse getPost(Long postId) {

        Post post = postRepository.findById(postId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Post not found"));

        if (post.getVisibilityStatus()
                != VisibilityStatus.PUBLISHED) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Post not found");
        }

        return toResponse(post);
    }

    // ==========================================
    // GET COMPLAINT CATEGORIES
    // ==========================================

    @Transactional(readOnly = true)
    public List<CategoryResponse> getCategories() {

        return categoryRepository.findAllByOrderByNameAsc()
                .stream()
                .map(category -> new CategoryResponse(
                        category.getCategoryId(),
                        category.getName()))
                .toList();
    }

    // ==========================================
    // OWNER EDIT AND SOFT DELETE
    @Transactional
    public PostResponse editPost(Long userId, Long postId, EditPostRequest request) {
        Post post = editablePost(userId, postId);
        post.setTitle(request.title().trim());
        post.setDescription(request.description().trim());
        postRepository.saveAndFlush(post);
        return toResponse(post);
    }

    @Transactional
    public void deletePost(Long userId, Long postId) {
        Post post = editablePost(userId, postId);
        post.setVisibilityStatus(VisibilityStatus.DELETED);
        postRepository.save(post);
    }

    private Post editablePost(Long userId, Long postId) {
        User user = getActiveUser(userId);
        if (user.getRole() != Role.CITIZEN && user.getRole() != Role.REPRESENTATIVE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only post authors can manage posts");
        }
        Post initial = postRepository.findById(postId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found"));
        if (!initial.getAuthor().getUserId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your post");
        }
        // Lock complaint before post, consistent with complaint workflow.
        if (initial.getPostType() == PostType.COMPLAINT) {
            ComplaintDetail detail = detailRepository.findByIdForUpdate(postId).orElseThrow(() ->
                    new ResponseStatusException(HttpStatus.NOT_FOUND, "Complaint not found"));
            if (detail.getStatus() != ComplaintStatus.REPORTED) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Complaint work has already started");
            }
        }
        Post post = postRepository.findByIdForUpdate(postId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found"));
        if (post.getVisibilityStatus() != VisibilityStatus.PUBLISHED) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found");
        }
        return post;
    }

    // VALIDATE UPLOADED IMAGES
    // ==========================================

    private List<String> validateImages(List<String> imageUrls) {

        if (imageUrls == null || imageUrls.isEmpty()) {
            return new ArrayList<>();
        }

        if (imageUrls.size() > 5) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Maximum five images are allowed");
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

            String fileName =
                    url.substring("/uploads/".length());

            Path file = directory.resolve(fileName)
                    .normalize();

            if (!file.startsWith(directory) ||
                    !Files.isRegularFile(
                            file,
                            java.nio.file.LinkOption.NOFOLLOW_LINKS)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Uploaded image not found");
            }
        }

        return new ArrayList<>(imageUrls);
    }

    // ==========================================
    // GET ACTIVE USER
    // ==========================================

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

    // ==========================================
    // GET AREA
    // ==========================================

    private Area getArea(Long areaId) {

        return areaRepository.findById(areaId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Invalid area"));
    }

    // ==========================================
    // CONVERT ENTITY TO RESPONSE DTO
    // ==========================================

    private PostResponse toResponse(Post post) {

        ComplaintDetail detail = null;

        List<Long> taggedIds = List.of();

        if (post.getPostType() == PostType.COMPLAINT) {

            detail = detailRepository
                    .findById(post.getPostId())
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.INTERNAL_SERVER_ERROR,
                                    "Complaint details missing"));

            taggedIds = tagRepository
                    .findByComplaint_PostId(post.getPostId())
                    .stream()
                    .map(tag -> tag.getRepresentative().getUserId())
                    .toList();
        }

        return new PostResponse(

                post.getPostId(),
                post.getAuthor().getUserId(),
                post.getAuthor().getFullName(),
                post.getAuthor().getUsername(),
                post.getAuthor().getRole(),

                post.getTitle(),
                post.getDescription(),
                post.getPostType(),

                post.getArea().getAreaId(),
                post.getArea().getName(),

                detail == null ? null :
                        detail.getCategory().getCategoryId(),

                detail == null ? null :
                        detail.getCategory().getName(),

                detail == null ? null : detail.getStatus(),

                detail == null ? null : detail.getSeverity(),
                detail == null ? null : detail.getLatitude(),
                detail == null ? null : detail.getLongitude(),
                detail == null ? null : detail.getLocationAddress(),

                taggedIds,

                List.copyOf(post.getImageUrls()),

                post.getCreatedAt(),
                post.getUpdatedAt()
        );
    }
}
