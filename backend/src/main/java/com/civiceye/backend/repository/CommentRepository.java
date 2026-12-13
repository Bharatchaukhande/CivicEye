package com.civiceye.backend.repository;

import com.civiceye.backend.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommentRepository
        extends JpaRepository<Comment, Long> {

    List<Comment> findByPost_PostIdOrderByCreatedAtAscCommentIdAsc(
            Long postId);

    long countByPost_PostIdAndDeletedFalse(
            Long postId);
}