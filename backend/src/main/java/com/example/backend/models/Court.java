package com.example.backend.models;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.example.backend.enums.CourtType;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Entity @Table(name = "\"Court\"")
public class Court {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "name") @NotBlank private String name;
    @JdbcTypeCode(SqlTypes.NAMED_ENUM) @Column(columnDefinition = "\"CourtType\"") private CourtType type;

    /* Constructors */
    protected Court() {}
    public Court (String name, CourtType type) {
        this.name = name;
        this.type = type;
    }

    /* Getters */
    public Long getId() { return id; }
    public String getName() { return name; }
    public CourtType getType() { return type; }

    /* Setters */
    public void setName(String name) { this.name = name; }
    public void setType(CourtType type) { this.type = type; }
}
