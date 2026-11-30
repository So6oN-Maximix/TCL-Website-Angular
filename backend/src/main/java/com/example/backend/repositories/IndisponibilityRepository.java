package com.example.backend.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.backend.models.Indisponibility;

public interface IndisponibilityRepository extends JpaRepository<Indisponibility, Long> {
    List<Indisponibility> findAllByOrderByStartDateAsc();
}
