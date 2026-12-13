package com.civiceye.backend.dto;

import com.civiceye.backend.enums.VoteType;
import jakarta.validation.constraints.NotNull;

public record VoteRequest(

        @NotNull
        VoteType voteType

) {}