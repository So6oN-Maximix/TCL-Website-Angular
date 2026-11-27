package com.example.backend.controllers;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;
import java.util.Optional;

import com.example.backend.models.Team;
import com.example.backend.services.TeamService;

@RestController @RequestMapping("/teams")
public class TeamController {
    private final TeamService teamService;

    public TeamController(TeamService teamService) { this.teamService = teamService; }

    @GetMapping() public List<Team> findAll() { return teamService.findAllByOrderByNameAsc(); }
    @GetMapping("/{id}") public Optional<Team> findById(@PathVariable  Long id) { return teamService.findById(id); }
}
