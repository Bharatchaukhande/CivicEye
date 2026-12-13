package com.civiceye.backend.entity;

import jakarta.persistence.*;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "representative_profiles")
public class RepresentativeProfile {

    @Id
    private Long userId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @Column(nullable = false, length = 100)
    private String designation;

    @Column(length = 100)
    private String politicalParty;

    @Column(length = 1000)
    private String bio;

    @Column(length = 1000)
    private String officialProfileUrl;

    @Column(length = 1000)
    private String profileImageUrl;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "representative_areas",
        joinColumns = @JoinColumn(
            name = "representative_id"
        ),
        inverseJoinColumns = @JoinColumn(
            name = "area_id"
        )
    )
    private Set<Area> areas = new HashSet<>();

    public RepresentativeProfile() {}

    public Long getUserId() {
        return userId;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }

    public String getPoliticalParty() {
        return politicalParty;
    }

    public void setPoliticalParty(String politicalParty) {
        this.politicalParty = politicalParty;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public String getOfficialProfileUrl() {
        return officialProfileUrl;
    }

    public void setOfficialProfileUrl(String officialProfileUrl) {
        this.officialProfileUrl = officialProfileUrl;
    }

    public String getProfileImageUrl() {
        return profileImageUrl;
    }

    public void setProfileImageUrl(String profileImageUrl) {
        this.profileImageUrl = profileImageUrl;
    }

    public Set<Area> getAreas() {
        return areas;
    }

    public void setAreas(Set<Area> areas) {
        this.areas = areas;
    }
}