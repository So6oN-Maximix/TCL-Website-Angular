package com.example.backend.dto;

import com.example.backend.enums.Role;
import com.example.backend.models.Team;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UpdateProfileRequest (
    @NotNull Long id,
    @NotBlank String firstName,
    @NotBlank String lastName,
    @NotBlank @Email String email,
    String phone,
    String licence,
    Role role,
    Team team,
    boolean cotisationPayed
) {}