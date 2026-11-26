package com.example.backend.services;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.example.backend.models.User;
import com.example.backend.repositories.UserRepository;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    
    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserRepository getUserRepository() { return userRepository; }
    public Optional<User> findByEmail(String email) { return userRepository.findByEmail(email); }

    public Optional<User> login(String email, String rawPassword) { return userRepository.findByEmail(email).stream().filter(u -> passwordEncoder.matches(rawPassword, u.getPassword())).findFirst(); }

    @Transactional public User signup(User user) {
        if (userRepository.existsByEmail(user.getEmail())) throw new ResponseStatusException(HttpStatus.CONFLICT, "Email déjà utilisé");
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }
}