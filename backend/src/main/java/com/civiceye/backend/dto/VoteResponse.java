package com.civiceye.backend.dto;

import com.civiceye.backend.enums.VoteType;

public record VoteResponse(

        Long postId,
        long upvotes,
        long downvotes,
        long score,
        VoteType userVote

) {}