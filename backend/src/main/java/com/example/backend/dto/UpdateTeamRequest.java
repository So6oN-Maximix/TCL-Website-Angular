package com.example.backend.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public record UpdateTeamRequest(
    Long id,
    @NotBlank String name,
    boolean isEngaged,
    Long captainId,
    String category,
    String division,
    String matchDay,
    Boolean cotisationPayed,
    List<Long> memberIds
) {}
