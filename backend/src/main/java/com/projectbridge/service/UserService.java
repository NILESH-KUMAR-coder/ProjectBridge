package com.projectbridge.service;

import com.projectbridge.domain.entity.User;
import com.projectbridge.domain.entity.UserInterest;
import com.projectbridge.dto.user.MatchingWeightsDto;
import com.projectbridge.dto.user.UpdateProfileRequest;
import com.projectbridge.dto.user.UserProfileDto;
import com.projectbridge.exception.BadRequestException;
import com.projectbridge.exception.ResourceNotFoundException;
import com.projectbridge.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class UserService {

    private static final long MAX_AVATAR_BYTES = 2 * 1024 * 1024;
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of("image/png", "image/jpeg", "image/webp");

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final Path avatarDir;

    public UserService(
            UserRepository userRepository,
            UserMapper userMapper,
            @Value("${app.upload.dir:./uploads}") String uploadDir
    ) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.avatarDir = Paths.get(uploadDir).toAbsolutePath().normalize().resolve("avatars");
    }

    @Transactional(readOnly = true)
    public UserProfileDto getMyProfile(Long userId) {
        User user = findUser(userId);
        return userMapper.toProfileDto(user, true);
    }

    @Transactional(readOnly = true)
    public UserProfileDto getUserProfile(Long targetUserId, Long viewerUserId) {
        User user = findUser(targetUserId);
        boolean isSelf = viewerUserId != null && viewerUserId.equals(targetUserId);
        return userMapper.toProfileDto(user, isSelf);
    }

    @Transactional
    public UserProfileDto updateMyProfile(Long userId, UpdateProfileRequest req) {
        User user = findUser(userId);
        user.setFullName(req.fullName().trim());
        user.setHeadline(trimOrNull(req.headline()));
        user.setBio(trimOrNull(req.bio()));
        if (req.backgroundType() != null) user.setBackgroundType(req.backgroundType());
        user.setEducationOrBackground(trimOrNull(req.educationOrBackground()));
        user.setLocation(trimOrNull(req.location()));
        if (req.availabilityStatus() != null) user.setAvailabilityStatus(req.availabilityStatus());
        if (req.experienceLevel() != null) user.setExperienceLevel(req.experienceLevel());
        if (req.weeklyAvailabilityHours() != null) user.setWeeklyAvailabilityHours(req.weeklyAvailabilityHours());
        user.setPreferredCollaborationRole(trimOrNull(req.preferredCollaborationRole()));
        user.setGithubUrl(trimOrNull(req.githubUrl()));
        user.setLinkedinUrl(trimOrNull(req.linkedinUrl()));
        user.setPortfolioUrl(trimOrNull(req.portfolioUrl()));

        if (req.preferredCategories() != null) {
            String csv = req.preferredCategories().stream()
                    .map(Enum::name)
                    .distinct()
                    .collect(Collectors.joining(","));
            user.setPreferredCategories(csv);
        }

        if (req.interests() != null) {
            user.getInterests().clear();
            Set<String> seen = new HashSet<>();
            for (String raw : req.interests()) {
                if (raw == null) continue;
                String cleaned = raw.trim();
                if (!cleaned.isEmpty() && seen.add(cleaned.toLowerCase())) {
                    UserInterest ui = new UserInterest();
                    ui.setUser(user);
                    ui.setInterestName(cleaned);
                    user.getInterests().add(ui);
                }
            }
        }

        if (req.matchingWeights() != null) {
            applyMatchingWeights(user, req.matchingWeights());
        }

        User saved = userRepository.save(user);
        return userMapper.toProfileDto(saved, true);
    }

    @Transactional
    public UserProfileDto uploadAvatar(Long userId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select an image file to upload");
        }
        if (file.getSize() > MAX_AVATAR_BYTES) {
            throw new BadRequestException("Avatar image must be 2 MB or smaller");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new BadRequestException("Only PNG, JPEG, and WEBP images are supported");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new BadRequestException("Failed to read uploaded file");
        }

        String extension = detectImageExtension(bytes);
        if (extension == null) {
            throw new BadRequestException("Invalid image file signature. Only PNG, JPEG, and WEBP files are allowed");
        }

        User user = findUser(userId);
        try {
            Files.createDirectories(avatarDir);
            String filename = UUID.randomUUID() + "." + extension;
            Path target = avatarDir.resolve(filename).normalize();
            if (!target.startsWith(avatarDir)) {
                throw new BadRequestException("Invalid upload path");
            }
            Files.write(target, bytes);

            deleteOldAvatarIfLocal(user.getAvatarUrl());
            user.setAvatarUrl("/api/v1/uploads/avatars/" + filename);
            User saved = userRepository.save(user);
            return userMapper.toProfileDto(saved, true);
        } catch (IOException e) {
            throw new RuntimeException("Could not store avatar image", e);
        }
    }

    public Resource loadAvatar(String filename) {
        if (filename == null || filename.contains("..") || filename.contains("/") || filename.contains("\\")) {
            throw new BadRequestException("Invalid filename");
        }
        try {
            Path filePath = avatarDir.resolve(filename).normalize();
            if (!filePath.startsWith(avatarDir) || !Files.exists(filePath)) {
                throw new ResourceNotFoundException("Avatar image not found");
            }
            return new UrlResource(filePath.toUri());
        } catch (IOException e) {
            throw new ResourceNotFoundException("Avatar image not found");
        }
    }

    private void applyMatchingWeights(User user, MatchingWeightsDto weights) {
        double sw = Math.max(0.0, weights.skillWeight());
        double iw = Math.max(0.0, weights.interestWeight());
        double ew = Math.max(0.0, weights.experienceWeight());
        double aw = Math.max(0.0, weights.availabilityWeight());
        double sum = sw + iw + ew + aw;
        if (sum <= 0.0) {
            throw new BadRequestException("Matching weights must sum to a positive value");
        }
        user.setMatchWeightSkill(round2(sw / sum));
        user.setMatchWeightInterest(round2(iw / sum));
        user.setMatchWeightExperience(round2(ew / sum));
        // Ensure exact sum of 1.00
        double remainder = round2(1.0 - user.getMatchWeightSkill() - user.getMatchWeightInterest() - user.getMatchWeightExperience());
        user.setMatchWeightAvailability(Math.max(0.0, remainder));
    }

    private double round2(double val) {
        return Math.round(val * 100.0) / 100.0;
    }

    private String detectImageExtension(byte[] bytes) {
        if (bytes.length >= 8
                && (bytes[0] & 0xFF) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47) {
            return "png";
        }
        if (bytes.length >= 3
                && (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF) {
            return "jpg";
        }
        if (bytes.length >= 12
                && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P') {
            return "webp";
        }
        return null;
    }

    private void deleteOldAvatarIfLocal(String oldUrl) {
        if (oldUrl != null && oldUrl.startsWith("/api/v1/uploads/avatars/")) {
            String oldName = oldUrl.substring("/api/v1/uploads/avatars/".length());
            if (!oldName.contains("..") && !oldName.contains("/")) {
                try {
                    Files.deleteIfExists(avatarDir.resolve(oldName).normalize());
                } catch (IOException ignored) {
                }
            }
        }
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private String trimOrNull(String s) {
        if (s == null) return null;
        String trimmed = s.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
