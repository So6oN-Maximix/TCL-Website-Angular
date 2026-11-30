package com.example.backend.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.backend.models.Court;

public interface CourtRepository extends JpaRepository<Court, Long> {
    List<Court> findAllByOrderByIdAsc();
    Boolean existsByName(String name);
}