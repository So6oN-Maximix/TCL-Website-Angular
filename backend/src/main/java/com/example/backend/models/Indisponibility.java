package com.example.backend.models;

import java.time.*;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.*;

@Entity @Table (name = "\"Indisponibilite\"")
public class Indisponibility {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "courtId") private Court court;
    @Column(name = "dateDebut") private Instant startDate;
    @Column(name = "raison") private String reason;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "createdUserId") private User user;
    @CreationTimestamp @Column(name = "createdAt", updatable = false) private Instant createdAt;

    /* Constructors */
    protected Indisponibility() {}
    public Indisponibility(Court court, Instant startDate, String reason, User user) {
        this.court = court;
        this.startDate = startDate;
        this.reason = reason;
        this.user = user;
    }

    /* Getters */
    public Long getId() { return id; }
    public Court getCourt() { return court; }
    public Instant getStartDate() { return startDate; }
    public String getReason() { return reason; }
    public User getUser() { return user; }

    /* Setters */
    public void setCourt(Court court) { this.court = court; }
    public void setStartDate(Instant starDate) { this.startDate = starDate; }
    public void setReason(String reason) { this.reason = reason; }
    public void serUser(User user) { this.user = user; }
}
