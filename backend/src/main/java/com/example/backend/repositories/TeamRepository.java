package com.example.backend.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.backend.models.Team;


public interface TeamRepository extends JpaRepository<Team, Long> {
    Optional<Team> findById(Long id);
    List<Team> findAllByOrderByNameAsc();
    Boolean existsByName(String name);
}