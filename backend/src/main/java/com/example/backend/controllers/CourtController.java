package com.example.backend.controllers;

import org.springframework.web.bind.annotation.RestController;

import com.example.backend.services.CourtService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

import com.example.backend.dto.CreateCourtRequest;
import com.example.backend.models.Court;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController  @RequestMapping("/courts")
public class CourtController {
    private final CourtService courtService;

    public CourtController(CourtService courtService) { this.courtService = courtService; }

    @GetMapping() public List<Court> findAll() { return courtService.findAllByOrderByIdAsc(); }

    @PostMapping("/add") public Court addCourt(@RequestBody CreateCourtRequest court) { return courtService.addCourt(court); }
    @PatchMapping("/save") public Court saveCourt(@RequestBody Court court) { return courtService.saveCourt(court); }
    @DeleteMapping("delete/{id}") public ResponseEntity<Void> deleteAccount(@PathVariable Long id) {
        courtService.deleteCourt(id);
        return ResponseEntity.noContent().build();
    }
}
