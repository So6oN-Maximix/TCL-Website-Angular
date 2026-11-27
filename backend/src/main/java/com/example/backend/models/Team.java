package com.example.backend.models;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Entity @Table(name = "\"Team\"")
public class Team {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "name") @NotBlank private String name;
    @Column(name = "isEngaged") private boolean isEngaged = false;
    @Column(name = "captainId") @NotBlank private Long captainId;
    @Column(name = "category") @NotBlank private String category;
    @Column(name = "division") @NotBlank private String division;
    @Column(name = "matchDay") @NotBlank private String matchDay;
    @OneToMany(mappedBy = "team") @JsonIgnore List<User> members;
    @Column(name = "results") private String[] results;

    /* Constructors */
    protected Team() {}
    public Team(String name, Long captainId, String category, String division, String matchDay, boolean isEngaged) {
        this.name = name;
        this.captainId = captainId;
        this.category = category;
        this.division = division;
        this.matchDay = matchDay;
        this.isEngaged = isEngaged;
    }
    public Team(String name, Long captainId, String category, String division, String matchDay) { this(name, captainId, category, division, matchDay, false); }

    /* Getters */
    public Long getId() { return id; }
    public String getName() { return name; }
    public Long getCaptainId() { return captainId; }
    public String getCategory() { return category; }
    public String getDivision() { return division; }
    public String getMatchDay() { return matchDay; }
    public boolean getIsEngaged() { return isEngaged; }

    /* Setters */
    public void setName(String name) { this.name = name; }
    public void setCaptainId(Long captainId) { this.captainId = captainId; }
    public void setCategory(String category) { this.category = category; }
    public void setDivision(String division) { this.division = division; }
    public void setMatchDay(String matchDay) { this.matchDay = matchDay; }
    public void setIsEngaged(boolean isEngaged) { this.isEngaged = isEngaged; }
}