package com.projectbridge.service;

import com.projectbridge.domain.entity.Skill;
import com.projectbridge.domain.entity.User;
import com.projectbridge.domain.entity.UserSkill;
import com.projectbridge.dto.user.AddUserSkillRequest;
import com.projectbridge.dto.user.SkillDto;
import com.projectbridge.dto.user.UserSkillDto;
import com.projectbridge.exception.BadRequestException;
import com.projectbridge.exception.ConflictException;
import com.projectbridge.exception.ResourceNotFoundException;
import com.projectbridge.repository.SkillRepository;
import com.projectbridge.repository.UserRepository;
import com.projectbridge.repository.UserSkillRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SkillService {

    private final SkillRepository skillRepository;
    private final UserSkillRepository userSkillRepository;
    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public SkillService(
            SkillRepository skillRepository,
            UserSkillRepository userSkillRepository,
            UserRepository userRepository,
            UserMapper userMapper
    ) {
        this.skillRepository = skillRepository;
        this.userSkillRepository = userSkillRepository;
        this.userRepository = userRepository;
        this.userMapper = userMapper;
    }

    @Transactional(readOnly = true)
    public List<SkillDto> listCatalog(String query) {
        List<Skill> skills = (query == null || query.isBlank())
                ? skillRepository.findAllByOrderByNameAsc()
                : skillRepository.findByNameContainingIgnoreCaseOrderByNameAsc(query.trim());
        return skills.stream()
                .map(s -> new SkillDto(s.getId(), s.getName(), s.getCategory()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UserSkillDto> getUserSkills(Long userId) {
        return userSkillRepository.findByUserIdOrderBySkillNameAsc(userId).stream()
                .map(userMapper::toUserSkillDto)
                .toList();
    }

    @Transactional
    public UserSkillDto addSkillToUser(Long userId, AddUserSkillRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Skill skill = resolveOrCreateSkill(req);

        if (userSkillRepository.existsByUserIdAndSkillId(userId, skill.getId())) {
            throw new ConflictException("Skill '" + skill.getName() + "' is already on your profile");
        }

        UserSkill userSkill = new UserSkill();
        userSkill.setUser(user);
        userSkill.setSkill(skill);
        userSkill.setExperienceLevel(req.experienceLevel());
        userSkill.setDescription(req.description() != null ? req.description().trim() : null);

        UserSkill saved = userSkillRepository.save(userSkill);
        return userMapper.toUserSkillDto(saved);
    }

    @Transactional
    public UserSkillDto updateUserSkill(Long userId, Long skillId, AddUserSkillRequest req) {
        UserSkill userSkill = userSkillRepository.findByUserIdAndSkillId(userId, skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found on your profile"));
        userSkill.setExperienceLevel(req.experienceLevel());
        userSkill.setDescription(req.description() != null ? req.description().trim() : null);
        return userMapper.toUserSkillDto(userSkillRepository.save(userSkill));
    }

    @Transactional
    public void removeSkillFromUser(Long userId, Long skillId) {
        if (!userSkillRepository.existsByUserIdAndSkillId(userId, skillId)) {
            throw new ResourceNotFoundException("Skill not found on your profile");
        }
        userSkillRepository.deleteByUserIdAndSkillId(userId, skillId);
    }

    public Skill resolveOrCreateSkill(AddUserSkillRequest req) {
        if (req.skillId() != null) {
            return skillRepository.findById(req.skillId())
                    .orElseThrow(() -> new ResourceNotFoundException("Skill not found"));
        }
        if (req.skillName() == null || req.skillName().isBlank()) {
            throw new BadRequestException("Either skillId or skillName must be provided");
        }
        String trimmedName = req.skillName().trim();
        return skillRepository.findByNameIgnoreCase(trimmedName)
                .orElseGet(() -> {
                    Skill created = new Skill();
                    created.setName(trimmedName);
                    created.setCategory(req.skillCategory() != null && !req.skillCategory().isBlank()
                            ? req.skillCategory().trim()
                            : "Custom");
                    return skillRepository.save(created);
                });
    }
}
