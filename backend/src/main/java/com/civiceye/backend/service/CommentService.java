package com.civiceye.backend.service;

import com.civiceye.backend.dto.*;
import com.civiceye.backend.entity.*;
import com.civiceye.backend.enums.*;
import com.civiceye.backend.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;

    public CommentService(
            CommentRepository commentRepository,
            PostRepository postRepository,
            UserRepository userRepository) {

        this.commentRepository = commentRepository;
        this.postRepository = postRepository;
        this.userRepository = userRepository;
    }

    // CREATE COMMENT OR REPLY

    @Transactional
    public CommentResponse createComment(
            Long postId,
            Long userId,
            CreateCommentRequest request) {

        Post post = getPublishedPost(postId);

        User user = getActiveUser(userId);

        if (user.getRole() == Role.ADMIN) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Admin cannot create comments");
        }

        Comment parent = null;

        if (request.parentCommentId() != null) {

            parent = commentRepository
                    .findById(request.parentCommentId())
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Parent comment not found"));

            if (!parent.getPost().getPostId()
                    .equals(postId)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Parent comment belongs to another post");
            }

            if (parent.isDeleted()) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Cannot reply to a deleted comment");
            }
        }

        Comment comment = new Comment();

        comment.setPost(post);
        comment.setAuthor(user);
        comment.setParentComment(parent);
        comment.setContent(request.content().trim());

        commentRepository.save(comment);

        return toResponse(comment);
    }

    // GET ALL COMMENTS

    @Transactional(readOnly = true)
    public List<CommentResponse> getComments(Long postId) {

        getPublishedPost(postId);

        return commentRepository
                .findByPost_PostIdOrderByCreatedAtAscCommentIdAsc(
                        postId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // EDIT COMMENT

    @Transactional
    public CommentResponse editComment(
            Long postId,
            Long commentId,
            Long userId,
            EditCommentRequest request) {

        getPublishedPost(postId);
        getActiveUser(userId);

        Comment comment = getComment(postId, commentId);

        if (!comment.getAuthor().getUserId()
                .equals(userId)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the author can edit this comment");
        }

        if (comment.isDeleted()) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Comment is deleted");
        }

        comment.setContent(request.content().trim());

        commentRepository.saveAndFlush(comment);

        return toResponse(comment);
    }

    // DELETE COMMENT

    @Transactional
    public void deleteComment(
            Long postId,
            Long commentId,
            Long userId) {

        getPublishedPost(postId);

        User user = getActiveUser(userId);

        Comment comment = getComment(postId, commentId);

        boolean isAuthor = comment.getAuthor()
                .getUserId().equals(userId);

        if (!isAuthor && user.getRole() != Role.ADMIN) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot delete this comment");
        }

        comment.setDeleted(true);

        comment.setContent("[deleted]");

        commentRepository.save(comment);
    }

    // COMMENT COUNT

    @Transactional(readOnly = true)
    public CommentCountResponse getCommentCount(
            Long postId) {

        getPublishedPost(postId);

        return new CommentCountResponse(
                postId,
                commentRepository
                        .countByPost_PostIdAndDeletedFalse(postId)
        );
    }

    // FIND COMMENT

    private Comment getComment(
            Long postId, Long commentId) {

        Comment comment = commentRepository
                .findById(commentId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Comment not found"));

        if (!comment.getPost().getPostId()
                .equals(postId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Comment not found");
        }

        return comment;
    }

    // FIND PUBLISHED POST

    private Post getPublishedPost(Long postId) {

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

        return post;
    }

    // FIND ACTIVE USER

    private User getActiveUser(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"));

        if (user.getAccountStatus()
                != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Account is not active");
        }

        return user;
    }

    // CONVERT TO DTO

    private CommentResponse toResponse(Comment comment) {

        User author = comment.getAuthor();

        return new CommentResponse(

                comment.getCommentId(),

                comment.getPost().getPostId(),

                comment.getParentComment() == null
                        ? null
                        : comment.getParentComment()
                                .getCommentId(),

                comment.isDeleted()
                        ? null : author.getUserId(),

                comment.isDeleted()
                        ? "[deleted]" : author.getFullName(),

                comment.isDeleted()
                        ? null : author.getUsername(),

                comment.isDeleted()
                        ? null : author.getRole(),

                comment.getContent(),
                comment.isDeleted(),

                comment.getCreatedAt(),
                comment.getUpdatedAt()
        );
    }
}