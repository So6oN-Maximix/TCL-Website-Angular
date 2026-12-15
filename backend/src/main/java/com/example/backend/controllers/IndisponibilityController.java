package com.example.backend.controllers;

import org.springframework.web.bind.annotation.RestController;

import com.example.backend.dto.CreateIndisponibilityRequest;
import com.example.backend.dto.CreateRecurringIndisponibilityRequest;
import com.example.backend.models.Indisponibility;
import com.example.backend.services.IndisponibilityService;

import org.springframework.web.bind.annotation.RequestMapping;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController @RequestMapping("/indisponibilities")
public class IndisponibilityController {
    private final IndisponibilityService indisponibilityService;

    public IndisponibilityController(IndisponibilityService indisponibilityService) { this.indisponibilityService = indisponibilityService; }

    @GetMapping() public List<Indisponibility> findAll() { return indisponibilityService.findAllByOrderByStartDateAsc(); }
    @PostMapping("/add") public Indisponibility addIndispo(@RequestBody CreateIndisponibilityRequest request) { return indisponibilityService.addIndispo(request); }
    @DeleteMapping("/delete/{id}")  public ResponseEntity<Void> deleteIndispo(@PathVariable Long id) {
        indisponibilityService.deleteIndispo(id);
        return ResponseEntity.noContent().build();
    }
    @PostMapping("/add-recurring") public List<Indisponibility> addRecurringIndispo(@RequestBody CreateRecurringIndisponibilityRequest request) { return indisponibilityService.addRecurringIndispo(request); }
}
