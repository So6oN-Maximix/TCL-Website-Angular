package com.example.backend.services;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.example.backend.dto.UpdateProfileRequest;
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
    public Optional<User> findById(Long id) { return userRepository.findById(id); }
    public List<User> findAllByOrderByLastNameAscFirstNameAsc() { return userRepository.findAllByOrderByLastNameAscFirstNameAsc(); }

    public Optional<User> login(String email, String rawPassword) { return userRepository.findByEmail(email).stream().filter(u -> passwordEncoder.matches(rawPassword, u.getPassword())).findFirst(); }

    @Transactional public User signup(User user) {
        if (userRepository.existsByEmail(user.getEmail())) throw new ResponseStatusException(HttpStatus.CONFLICT, "Email déjà utilisé");
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }
    
    @Transactional public User updateProfile(Long id, UpdateProfileRequest req) {
        User user = userRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (!user.getEmail().equalsIgnoreCase(req.email()) && userRepository.existsByEmail(req.email())) throw new ResponseStatusException(HttpStatus.CONFLICT, "Email déjà utilisé");

        user.setFirstName(req.firstName());
        user.setLastName(req.lastName());
        user.setEmail(req.email());
        user.setPhone(req.phone());
        return userRepository.save(user);
    }
    @Transactional public User updateProfileAdmin(UpdateProfileRequest req) {
        User user = userRepository.findById(req.id()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (!user.getEmail().equalsIgnoreCase(req.email()) && userRepository.existsByEmail(req.email())) throw new ResponseStatusException(HttpStatus.CONFLICT, "Email déjà utilisé");

        user.setFirstName(req.firstName());
        user.setLastName(req.lastName());
        user.setEmail(req.email());
        user.setPhone(req.phone());
        user.setRole(req.role());
        user.setLicence(req.licence());
        user.setTeam(req.team());
        user.setCotisationPayed(req.cotisationPayed());
        return userRepository.save(user);
    }

    @Transactional public void deleteAccount(Long id) {
        if (!userRepository.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        userRepository.deleteById(id);
    }
}