package com.example.backend.controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.backend.services.UserService;

import jakarta.validation.Valid;
import jakarta.websocket.server.PathParam;

import com.example.backend.dto.UpdateProfileRequest;
import com.example.backend.models.User;

@RestController @RequestMapping("/users")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) { this.userService = userService; }

    @GetMapping() public List<User> findAll() { return userService.findAllByOrderByLastNameAscFirstNameAsc(); }
    
    @PostMapping("/add") @ResponseStatus(HttpStatus.CREATED) public User create(@Valid @RequestBody User user) { return userService.signup(user); }

    @PatchMapping("/save") public ResponseEntity<?> save(@Valid @RequestBody UpdateProfileRequest request, Authentication authentication) {
        Long id = Long.parseLong(authentication.getName());
        return ResponseEntity.ok(userService.updateProfile(id, request));
    }
    @PatchMapping("/admin-save") public ResponseEntity<?> adminSave(@Valid @RequestBody UpdateProfileRequest request) { return ResponseEntity.ok(userService.updateProfileAdmin(request)); }
    @DeleteMapping("/delete/{id}") public ResponseEntity<Void> deleteAccount(@PathVariable Long id) {
        userService.deleteAccount(id);
        return ResponseEntity.noContent().build();
    }
}
