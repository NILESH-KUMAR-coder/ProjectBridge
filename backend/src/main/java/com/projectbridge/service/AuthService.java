package com.projectbridge.service;

import com.projectbridge.domain.entity.User;
import com.projectbridge.domain.enums.AvailabilityStatus;
import com.projectbridge.domain.enums.BackgroundType;
import com.projectbridge.domain.enums.ExperienceLevel;
import com.projectbridge.dto.auth.AuthResponse;
import com.projectbridge.dto.auth.LoginRequest;
import com.projectbridge.dto.auth.RegisterRequest;
import com.projectbridge.dto.user.UserProfileDto;
import com.projectbridge.exception.ConflictException;
import com.projectbridge.exception.ResourceNotFoundException;
import com.projectbridge.repository.UserRepository;
import com.projectbridge.security.JwtService;
import com.projectbridge.security.UserPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserMapper userMapper;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager,
            UserMapper userMapper
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.userMapper = userMapper;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists");
        }

        User user = new User();
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setFullName(request.fullName().trim());
        user.setBackgroundType(request.backgroundType() != null ? request.backgroundType() : BackgroundType.STUDENT);
        user.setEducationOrBackground(request.educationOrBackground());
        user.setPreferredCollaborationRole(request.preferredCollaborationRole());
        user.setAvailabilityStatus(AvailabilityStatus.AVAILABLE);
        user.setExperienceLevel(ExperienceLevel.INTERMEDIATE);
        user.setWeeklyAvailabilityHours(10);

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(new UserPrincipal(saved));
        return new AuthResponse(token, userMapper.toProfileDto(saved, true));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
        );

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String token = jwtService.generateToken(new UserPrincipal(user));
        return new AuthResponse(token, userMapper.toProfileDto(user, true));
    }

    @Transactional(readOnly = true)
    public UserProfileDto getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return userMapper.toProfileDto(user, true);
    }
}
