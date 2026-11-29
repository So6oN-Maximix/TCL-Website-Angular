package com.example.backend.controllers;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;
import java.util.Optional;

import com.example.backend.dto.CreateTeamRequest;
import com.example.backend.dto.UpdateTeamRequest;
import com.example.backend.models.Team;
import com.example.backend.models.User;
import com.example.backend.services.TeamService;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PostMapping;



@RestController @RequestMapping("/teams")
public class TeamController {
    private final TeamService teamService;

    public TeamController(TeamService teamService) { this.teamService = teamService; }

    @GetMapping() public List<Team> findAll() { return teamService.findAllByOrderByNameAsc(); }
    @GetMapping("/{id}") public Optional<Team> findById(@PathVariable Long id) { return teamService.findById(id); }
    @GetMapping("/{id}/members") public List<User> getTeamMembers(@PathVariable Long id) { return teamService.getTeamMembers(id); }

    @PostMapping("add") public Team addTeam(@RequestBody CreateTeamRequest team) { return teamService.createTeam(team); }
    @PatchMapping("/save") public ResponseEntity<?> save(@RequestBody UpdateTeamRequest request) { return ResponseEntity.ok(teamService.updateProfileAdmin(request)); }

    @DeleteMapping("/delete/{id}") public ResponseEntity<Void> deleteAccount(@PathVariable Long id) {
        teamService.deleteTeam(id);
        return ResponseEntity.noContent().build();
    }
}
