package com.example.backend.services;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.ArrayList;
import java.util.Collections;

import com.example.backend.repositories.TeamRepository;
import com.example.backend.repositories.UserRepository;

import jakarta.transaction.Transactional;

import com.example.backend.dto.CreateTeamRequest;
import com.example.backend.dto.UpdateTeamRequest;
import com.example.backend.models.Team;
import com.example.backend.models.User;

@Service 
public class TeamService {
    private final TeamRepository teamRepository;
    private final UserRepository userRepository;

    public TeamService(TeamRepository teamRepository, UserRepository userRepository) {
        this.teamRepository = teamRepository;
        this.userRepository = userRepository;
    }
    
    public Optional<Team> findById(Long id) { return teamRepository.findById(id); }
    public List<Team> findAllByOrderByNameAsc() { return teamRepository.findAllByOrderByNameAsc(); }
    public List<User> getTeamMembers(Long id) { return teamRepository.findById(id).map(Team::getMembers).orElse(Collections.emptyList()); }

    @Transactional public Team createTeam(CreateTeamRequest team) {
        if (teamRepository.existsByName(team.name())) throw new ResponseStatusException(HttpStatus.CONFLICT, "Nom déjà utilisé");

        User captain = userRepository.findById(team.captainId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Capitaine introuvable"));
        Team createdTeam = new Team(team.name(), team.category(), team.division(), team.matchDay());
        createdTeam.setCaptain(captain);

        Team savedTeam = teamRepository.save(createdTeam);
        captain.setTeam(savedTeam);userRepository.save(captain);
        savedTeam.setMembers(List.of(captain));

        return savedTeam;
    }

    @Transactional public Team updateProfileAdmin(UpdateTeamRequest req) {
        Team team = teamRepository.findById(req.id()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        team.setName(req.name());
        team.setIsEngaged(req.isEngaged());
        team.setCategory(req.category());
        team.setDivision(req.division());
        team.setMatchDay(req.matchDay());

        User captain = userRepository.findById(req.captainId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Le capitaine est obligatoire"));
        team.setCaptain(captain);

        if (team.getMembers() != null) {
            for (User oldMember : team.getMembers()) {
                if (!req.memberIds().contains(oldMember.getId())) oldMember.setTeam(null);
            }
        }

        List<User> newMembers = new ArrayList<>();
        for (Long memberId : req.memberIds()) {
            User member = userRepository.findById(memberId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Joueur introuvable"));
            member.setTeam(team);
            newMembers.add(member);
        }

        team.setMembers(newMembers);
        userRepository.saveAll(newMembers);

        return teamRepository.save(team);
    }

    @Transactional public void deleteTeam(Long id) {
        Team team = teamRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Équipe introuvable"));

        if (team.getMembers() != null) {
            for (User member : team.getMembers()) { member.setTeam(null); }
            userRepository.saveAll(team.getMembers());
        }
        teamRepository.delete(team);
    }
}
