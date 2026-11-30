package com.example.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public record CreateIndisponibilityRequest(
    Long id,
    @NotNull Long courtId,
    @NotBlank String reason,
    Instant startDate,
    @NotNull Long userId
) {}
