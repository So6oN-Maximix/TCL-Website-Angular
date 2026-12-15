package com.example.backend.dto;

import java.time.LocalDate;
import java.util.List;

public record CreateRecurringIndisponibilityRequest(
    Long courtId,
    String reason,
    int startHour,
    int endHour,
    List<Integer> daysOfWeek,
    LocalDate startDate,
    String endType,
    LocalDate endDate,
    Integer weeksCount,
    Long userId
) {}