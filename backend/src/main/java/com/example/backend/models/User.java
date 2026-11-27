package com.example.backend.models;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcType;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.dialect.type.PostgreSQLEnumJdbcType;

import com.example.backend.enums.Role;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.Instant;

@Entity
@Table(name = "\"User\"")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "sexe") private boolean sexe = true;
    @Column(name = "email") @NotBlank private String email;
    @Column(name = "password") @NotBlank @JsonProperty(access = JsonProperty.Access.WRITE_ONLY) private String password;
    @Column(name = "firstName") @NotBlank private String firstName;
    @Column(name = "lastName") @NotBlank private String lastName;
    @Enumerated(EnumType.STRING) @JdbcType(PostgreSQLEnumJdbcType.class) @Column(name = "role") private Role role; 
    @Column(name = "sectionId") private Long sectionId;
    @Column(name = "licence") private String licence;
    @Column(name = "phone") private String phone;
    @Column(name = "cotisationPayed") private boolean cotisationPayed = false;
    @ManyToOne(fetch = FetchType.EAGER) @JoinColumn(name = "teamId") private Team team;
    @Column(name = "memberSince") private Instant memberSince;
    @CreationTimestamp @Column(name = "createdAt", updatable = false) private Instant createdAt;
    @UpdateTimestamp @Column(name = "updatedAt") private Instant updatedAt;

    /* Constructors */
    protected User() {}
    public User(String email, String password, String firstName, String lastName, String licence, String phone) {
        this.email = email;
        this.password = password;
        this.firstName = firstName;
        this.lastName = lastName;
        this.licence = licence;
        this.phone = phone;
    }
    public static User withoutPhone(String email, String password, String firstName, String lastName, String licence) { return new User(email, password, firstName, lastName, licence, null);}
    public static User withoutLicence(String email, String password, String firstName, String lastName, String phone) { return new User(email, password, firstName, lastName, null, phone); }

    /* Getters */
    public Long getId() { return id; }
    public boolean getSexe() { return sexe; }
    public String getEmail() { return email; }
    public String getPassword() { return password; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public Role getRole() { return role; }
    public Long getSectionId() { return sectionId; }
    public String getLicence() { return licence; }
    public String getPhone() { return phone; }
    public Team getTeam() { return team; }
    public boolean getCotisationPayed() { return cotisationPayed; }
    public Instant getMemberSince() { return memberSince; }

    /* Setters */
    public void setSexe(boolean sexe) { this.sexe = sexe; }
    public void setEmail(String email) { this.email = email; }
    public void setPassword(String password) { this.password = password; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setRole(Role role) { this.role = role; }
    public void setSectionId(Long sectionId) { this.sectionId = sectionId; }
    public void setLicence(String licence) { this.licence = licence; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setTeam(Team team) { this.team = team; }
    public void setCotisationPayed(boolean cotisationPayed) { this.cotisationPayed = cotisationPayed; }
    public void setMemberSince(Instant memberSince) { this.memberSince = memberSince; }
}
