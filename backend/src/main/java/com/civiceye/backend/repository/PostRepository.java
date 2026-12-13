package com.civiceye.backend.repository;

import com.civiceye.backend.entity.Post;
import com.civiceye.backend.enums.VisibilityStatus;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PostRepository
        extends JpaRepository<Post, Long> {

    List<Post> findByVisibilityStatusOrderByCreatedAtDesc(
            VisibilityStatus visibilityStatus);

    List<Post>
    findByArea_AreaIdAndVisibilityStatusOrderByCreatedAtDesc(
            Long areaId,
            VisibilityStatus visibilityStatus);

    List<Post>
    findByAuthor_UserIdAndVisibilityStatusOrderByCreatedAtDesc(
            Long userId,
            VisibilityStatus visibilityStatus);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Post p WHERE p.postId = :postId")
    Optional<Post> findByIdForUpdate(
            @Param("postId") Long postId);
}