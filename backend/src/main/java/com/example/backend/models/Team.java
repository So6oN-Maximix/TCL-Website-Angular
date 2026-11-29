package com.example.backend.models;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Entity @Table(name = "\"Team\"")
public class Team {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "name") @NotBlank private String name;
    @Column(name = "isEngaged") private Boolean isEngaged = false;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "captainId") @JsonIgnoreProperties("team") private User captain;
    @Column(name = "category") @NotBlank private String category;
    @Column(name = "division") @NotBlank private String division;
    @Column(name = "matchDay") @NotBlank private String matchDay;
    @OneToMany(mappedBy = "team") @JsonIgnoreProperties("team") List<User> members;
    @Column(name = "results") private String[] results;

    /* Constructors */
    protected Team() {}
    public Team(String name, String category, String division, String matchDay, Boolean isEngaged) {
        this.name = name;
        this.category = category;
        this.division = division;
        this.matchDay = matchDay;
        this.isEngaged = isEngaged;
    }
    public Team(String name, String category, String division, String matchDay) { this(name, category, division, matchDay, false); }

    /* Getters */
    public Long getId() { return id; }
    public String getName() { return name; }
    public User getCaptain() { return captain; }
    public String getCategory() { return category; }
    public String getDivision() { return division; }
    public String getMatchDay() { return matchDay; }
    public Boolean getIsEngaged() { return isEngaged; }
    public List<User> getMembers() { return members; }

    /* Setters */
    public void setName(String name) { this.name = name; }
    public void setCaptain(User captain) { this.captain = captain; }
    public void setCategory(String category) { this.category = category; }
    public void setDivision(String division) { this.division = division; }
    public void setMatchDay(String matchDay) { this.matchDay = matchDay; }
    public void setIsEngaged(Boolean isEngaged) { this.isEngaged = isEngaged; } 
    public void setMembers(List<User> members) { this.members = members; }
}