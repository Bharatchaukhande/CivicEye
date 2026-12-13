package com.civiceye.backend.service;

import com.civiceye.backend.dto.*;
import com.civiceye.backend.entity.*;
import com.civiceye.backend.enums.*;
import com.civiceye.backend.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class VoteService {

    private final PostVoteRepository voteRepository;
    private final PostRepository postRepository;
    private final UserRepository userRepository;

    public VoteService(
            PostVoteRepository voteRepository,
            PostRepository postRepository,
            UserRepository userRepository) {

        this.voteRepository = voteRepository;
        this.postRepository = postRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public VoteResponse vote(
            Long postId,
            Long userId,
            VoteRequest request) {

        Post post = postRepository.findByIdForUpdate(postId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Post not found"));

        checkVisibility(post);

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"));

        if (user.getAccountStatus() != AccountStatus.ACTIVE ||
                user.getRole() == Role.ADMIN) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Voting is not allowed");
        }

        PostVote existingVote = voteRepository
                .findByPost_PostIdAndUser_UserId(
                        postId, userId)
                .orElse(null);

        if (existingVote == null) {

            PostVote vote = new PostVote();

            vote.setPost(post);
            vote.setUser(user);
            vote.setVoteType(request.voteType());

            voteRepository.save(vote);

        } else if (existingVote.getVoteType()
                == request.voteType()) {

            voteRepository.delete(existingVote);

        } else {

            existingVote.setVoteType(request.voteType());

            voteRepository.save(existingVote);
        }

        voteRepository.flush();

        return buildResponse(postId, userId);
    }

    @Transactional(readOnly = true)
    public VoteResponse getVotes(
            Long postId, Long userId) {

        Post post = postRepository.findById(postId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Post not found"));

        checkVisibility(post);

        return buildResponse(postId, userId);
    }

    private void checkVisibility(Post post) {

        if (post.getVisibilityStatus()
                != VisibilityStatus.PUBLISHED) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Post not found");
        }
    }

    private VoteResponse buildResponse(
            Long postId, Long userId) {

        long upvotes = voteRepository
                .countByPost_PostIdAndVoteType(
                        postId, VoteType.UPVOTE);

        long downvotes = voteRepository
                .countByPost_PostIdAndVoteType(
                        postId, VoteType.DOWNVOTE);

        VoteType userVote = null;

        if (userId != null) {

            userVote = voteRepository
                    .findByPost_PostIdAndUser_UserId(
                            postId, userId)
                    .map(PostVote::getVoteType)
                    .orElse(null);
        }

        return new VoteResponse(
                postId,
                upvotes,
                downvotes,
                upvotes - downvotes,
                userVote
        );
    }
}