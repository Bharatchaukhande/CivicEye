package com.civiceye.backend.entity;

import com.civiceye.backend.enums.VoteType;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "post_votes",
    uniqueConstraints = @UniqueConstraint(
        columnNames = {"post_id", "user_id"}
    )
)
public class PostVote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long voteId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "post_id", nullable = false)
    private Post post;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private VoteType voteType;

    @Column(nullable = false)
    private Instant createdAt;

    public PostVote() {}

    @PrePersist
    public void onCreate() {
        createdAt = Instant.now();
    }

    public Long getVoteId() {
        return voteId;
    }

    public Post getPost() {
        return post;
    }

    public void setPost(Post post) {
        this.post = post;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public VoteType getVoteType() {
        return voteType;
    }

    public void setVoteType(VoteType voteType) {
        this.voteType = voteType;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}