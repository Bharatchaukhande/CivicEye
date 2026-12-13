package com.civiceye.backend.repository;

import com.civiceye.backend.entity.PostVote;
import com.civiceye.backend.enums.VoteType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PostVoteRepository
        extends JpaRepository<PostVote, Long> {

    Optional<PostVote> findByPost_PostIdAndUser_UserId(
            Long postId, Long userId);

    long countByPost_PostIdAndVoteType(
            Long postId, VoteType voteType);
}