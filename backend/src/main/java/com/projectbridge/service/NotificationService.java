package com.projectbridge.service;

import com.projectbridge.domain.entity.Notification;
import com.projectbridge.domain.entity.Project;
import com.projectbridge.domain.entity.ProjectTask;
import com.projectbridge.domain.entity.User;
import com.projectbridge.domain.enums.NotificationType;
import com.projectbridge.domain.enums.TaskStatus;
import com.projectbridge.dto.notification.NotificationDto;
import com.projectbridge.dto.notification.NotificationsResponseDto;
import com.projectbridge.exception.ForbiddenException;
import com.projectbridge.exception.ResourceNotFoundException;
import com.projectbridge.repository.NotificationRepository;
import com.projectbridge.repository.ProjectTaskRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final ProjectTaskRepository taskRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            ProjectTaskRepository taskRepository
    ) {
        this.notificationRepository = notificationRepository;
        this.taskRepository = taskRepository;
    }

    @Transactional
    public void createNotification(
            User recipient,
            NotificationType type,
            String title,
            String message,
            Project project,
            Long relatedEntityId,
            String link
    ) {
        Notification notification = new Notification();
        notification.setUser(recipient);
        notification.setType(type);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setRelatedProject(project);
        notification.setRelatedEntityId(relatedEntityId);
        notification.setLink(link);
        notification.setIsRead(false);
        notificationRepository.save(notification);
    }

    @Transactional
    public NotificationsResponseDto getMyNotifications(Long userId) {
        checkUpcomingTaskDeadlines(userId);
        List<NotificationDto> items = notificationRepository
                .findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(0, 50))
                .getContent()
                .stream()
                .map(this::toDto)
                .toList();
        long unreadCount = notificationRepository.countByUserIdAndIsReadFalse(userId);
        return new NotificationsResponseDto(items, unreadCount);
    }

    @Transactional
    public NotificationDto markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (!notification.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You cannot modify another user's notification");
        }
        notification.setIsRead(true);
        return toDto(notificationRepository.save(notification));
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> unread = notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
        for (Notification n : unread) {
            n.setIsRead(true);
        }
        notificationRepository.saveAll(unread);
    }

    @Transactional(readOnly = true)
    public long countUnread(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    private void checkUpcomingTaskDeadlines(Long userId) {
        LocalDate today = LocalDate.now();
        LocalDate soon = today.plusDays(2);
        List<ProjectTask> dueSoonTasks = taskRepository.findByAssigneeIdAndStatusNotAndDueDateBetween(
                userId, TaskStatus.COMPLETED, today, soon
        );
        if (dueSoonTasks.isEmpty()) return;

        List<Notification> existing = notificationRepository
                .findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(0, 100))
                .getContent();

        for (ProjectTask task : dueSoonTasks) {
            boolean alreadyNotified = existing.stream()
                    .anyMatch(n -> n.getType() == NotificationType.TASK_DEADLINE_APPROACHING
                            && task.getId().equals(n.getRelatedEntityId()));
            if (!alreadyNotified) {
                createNotification(
                        task.getAssignee(),
                        NotificationType.TASK_DEADLINE_APPROACHING,
                        "Task deadline approaching",
                        "Task \"" + task.getTitle() + "\" in " + task.getProject().getTitle() + " is due on " + task.getDueDate(),
                        task.getProject(),
                        task.getId(),
                        "/projects/" + task.getProject().getId() + "/workspace"
                );
            }
        }
    }

    private NotificationDto toDto(Notification n) {
        return new NotificationDto(
                n.getId(),
                n.getType(),
                n.getTitle(),
                n.getMessage(),
                n.getRelatedProject() != null ? n.getRelatedProject().getId() : null,
                n.getRelatedEntityId(),
                n.getLink(),
                Boolean.TRUE.equals(n.getIsRead()),
                n.getCreatedAt()
        );
    }
}
