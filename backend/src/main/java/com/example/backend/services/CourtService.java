package com.example.backend.services;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import com.example.backend.dto.CreateCourtRequest;
import com.example.backend.models.Court;
import com.example.backend.repositories.CourtRepository;

import jakarta.transaction.Transactional;

@Service
public class CourtService {
    private final CourtRepository courtRepository;

    public CourtService(CourtRepository courtRepository) { this.courtRepository = courtRepository; }

    public List<Court> findAllByOrderByIdAsc() { return courtRepository.findAllByOrderByIdAsc(); }

    @Transactional
    public Court addCourt(CreateCourtRequest court) {
        if (court.name() == null || court.type() == null || court.name().isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        if (courtRepository.existsByName(court.name())) throw new ResponseStatusException(HttpStatus.CONFLICT, "Nom déja utilisé");
        Court newCourt = new Court(court.name(), court.type());
        return courtRepository.save(newCourt);
    }

    @Transactional
    public Court saveCourt(Court court) {
        Court courtToModif = courtRepository.findById(court.getId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Court introuvable"));
        courtToModif.setName(court.getName());
        courtToModif.setType(court.getType());
        return courtRepository.save(courtToModif);
    }

    @Transactional public void deleteCourt(Long id) {
        if (!courtRepository.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        courtRepository.deleteById(id);
    }
}
