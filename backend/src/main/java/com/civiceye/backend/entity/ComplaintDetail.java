
package com.civiceye.backend.entity;

import com.civiceye.backend.enums.ComplaintStatus;
import com.civiceye.backend.enums.ResolutionMethod;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "complaint_details")
public class ComplaintDetail {

    @Id
    private Long postId;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId
    @JoinColumn(name = "post_id")
    private Post post;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private ComplaintCategory category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ComplaintStatus status =
            ComplaintStatus.REPORTED;

    @Column(length = 30)
    private String severity;

    private Double latitude;

    private Double longitude;

    @Column(length = 500)
    private String locationAddress;

    private Instant resolvedAt;

    private Instant resolutionSubmittedAt;

    private Instant verificationDeadline;

    @Enumerated(EnumType.STRING)
    private ResolutionMethod resolutionMethod;

    public ComplaintDetail() {}

    public Long getPostId() {
        return postId;
    }

    public Post getPost() {
        return post;
    }

    public void setPost(Post post) {
        this.post = post;
    }

    public ComplaintCategory getCategory() {
        return category;
    }

    public void setCategory(ComplaintCategory category) {
        this.category = category;
    }

    public ComplaintStatus getStatus() {
        return status;
    }

    public void setStatus(ComplaintStatus status) {
        this.status = status;
    }

    public String getSeverity() {
        return severity;
    }

    public void setSeverity(String severity) {
        this.severity = severity;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public String getLocationAddress() {
        return locationAddress;
    }

    public void setLocationAddress(String locationAddress) {
        this.locationAddress = locationAddress;
    }

    public Instant getResolvedAt() {
        return resolvedAt;
    }

    public void setResolvedAt(Instant resolvedAt) {
        this.resolvedAt = resolvedAt;
    }

    public Instant getResolutionSubmittedAt() {
        return resolutionSubmittedAt;
    }

    public void setResolutionSubmittedAt(
            Instant resolutionSubmittedAt) {
        this.resolutionSubmittedAt = resolutionSubmittedAt;
    }

    public Instant getVerificationDeadline() {
        return verificationDeadline;
    }

    public void setVerificationDeadline(
            Instant verificationDeadline) {
        this.verificationDeadline = verificationDeadline;
    }

    public ResolutionMethod getResolutionMethod() {
        return resolutionMethod;
    }

    public void setResolutionMethod(
            ResolutionMethod resolutionMethod) {
        this.resolutionMethod = resolutionMethod;
    }
}

