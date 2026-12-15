package com.example.backend.services;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.backend.dto.CreateIndisponibilityRequest;
import com.example.backend.enums.Role;
import com.example.backend.models.Court;
import com.example.backend.models.User;
import com.example.backend.models.Indisponibility;
import com.example.backend.repositories.CourtRepository;
import com.example.backend.repositories.IndisponibilityRepository;
import com.example.backend.repositories.UserRepository;
import com.example.backend.dto.CreateRecurringIndisponibilityRequest;

import jakarta.transaction.Transactional;

@Service
public class IndisponibilityService {
    private final IndisponibilityRepository indisponibilityRepository;
    private final CourtRepository courtRepository;
    private final UserRepository userRepository;

    public IndisponibilityService(IndisponibilityRepository indisponibilityRepository, CourtRepository courtRepository, UserRepository userRepository) {
        this.indisponibilityRepository = indisponibilityRepository;
        this.courtRepository = courtRepository;
        this.userRepository = userRepository;
    }

    public List<Indisponibility> findAllByOrderByStartDateAsc() { return indisponibilityRepository.findAllByOrderByStartDateAsc(); }

    public Indisponibility addIndispo(CreateIndisponibilityRequest request) {
        if (request.reason().isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Raison obligatoire");
        if (request.courtId() == null | request.courtId() == 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Court manquant");
        if (request.userId() == null | request.userId() == 0) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Utilisateur manquant");
        if (request.startDate().isBefore(Instant.now())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Date de blocage invalide");

        Court court = courtRepository.findById(request.courtId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Court introuvable"));
        User user = userRepository.findById(request.userId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        if (user.getRole() == Role.MEMBRE || user.getRole() == Role.VISITEUR) throw new ResponseStatusException(HttpStatus.NOT_ACCEPTABLE, "L'utilisateur n'est pas un administrateur");

        Indisponibility indisponibility = new Indisponibility(court, request.startDate(), request.reason(), user);
        return indisponibilityRepository.save(indisponibility);
    }

    @Transactional public void deleteIndispo(Long id) {
        if (!indisponibilityRepository.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        indisponibilityRepository.deleteById(id);
    }

    @Transactional public List<Indisponibility> addRecurringIndispo(CreateRecurringIndisponibilityRequest request) {
        LocalDate endLimit = "after-count".equals(request.endType())
            ? request.startDate().plusWeeks(request.weeksCount()).minusDays(1)
            : request.endDate();

        if (endLimit == null || endLimit.isBefore(request.startDate())) throw new IllegalArgumentException("Date de fin invalide");

        Set<DayOfWeek> targetDays = request.daysOfWeek().stream()
            .map(d -> d == 0 ? DayOfWeek.SUNDAY : DayOfWeek.of(d))
            .collect(Collectors.toSet());

        List<Indisponibility> created = new ArrayList<>();
        for (LocalDate date = request.startDate(); !date.isAfter(endLimit); date = date.plusDays(1)) {
            if (!targetDays.contains(date.getDayOfWeek())) continue;

            for (int hour = request.startHour(); hour < request.endHour(); hour++) {
                if (hour == 13) continue;

                Instant slotStart = date.atTime(hour, 0)
                    .atZone(ZoneId.systemDefault())
                    .toInstant();

                CreateIndisponibilityRequest singleReq = new CreateIndisponibilityRequest(
                    null,
                    request.courtId(),
                    request.reason(),
                    slotStart,
                    request.userId()
                );
                created.add(addIndispo(singleReq));
            }
        }
        return created;
    }
}
