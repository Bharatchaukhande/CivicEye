package com.civiceye.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(
    name = "districts",
    uniqueConstraints = @UniqueConstraint(
        columnNames = {"state_id", "name"}
    )
)
public class District {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long districtId;

    @Column(nullable = false)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "state_id", nullable = false)
    private State state;

    public District() {}

    public Long getDistrictId() {
        return districtId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public State getState() {
        return state;
    }

    public void setState(State state) {
        this.state = state;
    }
}
