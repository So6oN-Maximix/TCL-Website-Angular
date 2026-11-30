package com.example.backend.dto;

import com.example.backend.enums.CourtType;

public record CreateCourtRequest(
    String name,
    CourtType type
) {}
