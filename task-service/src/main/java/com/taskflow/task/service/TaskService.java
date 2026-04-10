package com.taskflow.task.service;

import com.taskflow.task.dto.DashboardSummaryResponse;
import com.taskflow.task.dto.TaskRequest;
import com.taskflow.task.dto.TaskResponse;
import com.taskflow.task.model.Task;
import com.taskflow.task.model.TaskPriority;
import com.taskflow.task.model.TaskStatus;
import com.taskflow.task.repository.TaskRepository;
import com.taskflow.task.security.UserPrincipal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.stream.Stream;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<TaskResponse> findAll(String q, String status, String priority, Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        boolean isAdmin = "ADMIN".equals(principal.role());

        Stream<Task> stream = (isAdmin ? taskRepository.findAll() : taskRepository.findByOwnerEmailIgnoreCaseOrderByCreatedAtDesc(principal.email()))
                .stream();

        if (q != null && !q.isBlank()) {
            String normalized = q.toLowerCase();
            stream = stream.filter(task ->
                    task.getTitle().toLowerCase().contains(normalized) ||
                    (task.getDescription() != null && task.getDescription().toLowerCase().contains(normalized))
            );
        }

        if (status != null && !status.isBlank()) {
            TaskStatus taskStatus = TaskStatus.valueOf(status);
            stream = stream.filter(task -> task.getStatus() == taskStatus);
        }

        if (priority != null && !priority.isBlank()) {
            TaskPriority taskPriority = TaskPriority.valueOf(priority);
            stream = stream.filter(task -> task.getPriority() == taskPriority);
        }

        return stream
                .sorted(Comparator.comparing(Task::getCreatedAt).reversed())
                .map(this::toResponse)
                .toList();
    }

    public TaskResponse create(TaskRequest request, Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();

        Task task = new Task();
        task.setTitle(request.title());
        task.setDescription(request.description());
        task.setStatus(request.status());
        task.setPriority(request.priority());
        task.setDueDate(request.dueDate());
        task.setOwnerEmail(principal.email());

        return toResponse(taskRepository.save(task));
    }

    public TaskResponse update(UUID id, TaskRequest request, Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        Task task = findOwnedOrAdmin(id, principal);

        task.setTitle(request.title());
        task.setDescription(request.description());
        task.setStatus(request.status());
        task.setPriority(request.priority());
        task.setDueDate(request.dueDate());

        return toResponse(taskRepository.save(task));
    }

    public void delete(UUID id, Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        Task task = findOwnedOrAdmin(id, principal);
        taskRepository.delete(task);
    }

    public DashboardSummaryResponse summary(Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        boolean isAdmin = "ADMIN".equals(principal.role());

        List<Task> tasks = isAdmin ? taskRepository.findAll() : taskRepository.findByOwnerEmailIgnoreCaseOrderByCreatedAtDesc(principal.email());

        long total = tasks.size();
        long pending = tasks.stream().filter(task -> task.getStatus() == TaskStatus.PENDING).count();
        long inProgress = tasks.stream().filter(task -> task.getStatus() == TaskStatus.IN_PROGRESS).count();
        long done = tasks.stream().filter(task -> task.getStatus() == TaskStatus.DONE).count();
        long overdue = tasks.stream()
                .filter(task -> task.getDueDate() != null && task.getDueDate().isBefore(LocalDate.now()) && task.getStatus() != TaskStatus.DONE)
                .count();
        long highPriority = tasks.stream()
                .filter(task -> task.getPriority() == TaskPriority.HIGH || task.getPriority() == TaskPriority.URGENT)
                .count();

        return new DashboardSummaryResponse(total, pending, inProgress, done, overdue, highPriority);
    }

    private Task findOwnedOrAdmin(UUID id, UserPrincipal principal) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tarea no encontrada"));

        if (!"ADMIN".equals(principal.role()) && !task.getOwnerEmail().equalsIgnoreCase(principal.email())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No puedes modificar esta tarea");
        }

        return task;
    }

    private TaskResponse toResponse(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getPriority(),
                task.getDueDate(),
                task.getOwnerEmail(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }
}
