
package com.civiceye.backend.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "complaint_tags",
    uniqueConstraints = @UniqueConstraint(
        columnNames = {"complaint_id", "representative_id"}
    )
)
public class ComplaintTag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long tagId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "complaint_id", nullable = false)
    private ComplaintDetail complaint;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "representative_id", nullable = false)
    private RepresentativeProfile representative;

    @Column(nullable = false, updatable = false)
    private Instant taggedAt;

    public ComplaintTag() {}

    @PrePersist
    public void onCreate() {
        taggedAt = Instant.now();
    }

    public Long getTagId() {
        return tagId;
    }

    public ComplaintDetail getComplaint() {
        return complaint;
    }

    public void setComplaint(ComplaintDetail complaint) {
        this.complaint = complaint;
    }

    public RepresentativeProfile getRepresentative() {
        return representative;
    }

    public void setRepresentative(
            RepresentativeProfile representative) {
        this.representative = representative;
    }

    public Instant getTaggedAt() {
        return taggedAt;
    }
}
