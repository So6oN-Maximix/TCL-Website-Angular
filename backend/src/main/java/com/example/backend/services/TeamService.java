package com.example.backend.services;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

import com.example.backend.repositories.TeamRepository;
import com.example.backend.models.Team;

@Service 
public class TeamService {
    private final TeamRepository teamRepository;

    public TeamService(TeamRepository teamRepository) { this.teamRepository = teamRepository; }
    
    public Optional<Team> findById(Long id) { return teamRepository.findById(id); }
    public List<Team> findAllByOrderByNameAsc() { return teamRepository.findAllByOrderByNameAsc(); }
}
