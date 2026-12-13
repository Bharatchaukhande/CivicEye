package com.civiceye.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "areas",
    uniqueConstraints = @UniqueConstraint(
        columnNames = {"district_id", "name"}
    )
)
public class Area {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long areaId;

    @Column(nullable = false)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "district_id", nullable = false)
    private District district;

    public Area() {}

    public Long getAreaId() {
        return areaId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public District getDistrict() {
        return district;
    }

    public void setDistrict(District district) {
        this.district = district;
    }
}