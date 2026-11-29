package com.example.backend.dto;

public record CreateTeamRequest(
    String name,
    String category,
    String division,
    String matchDay,
    Long captainId
) {}
