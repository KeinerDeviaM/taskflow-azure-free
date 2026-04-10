package com.taskflow.task.repository;

import com.taskflow.task.model.Task;
import com.taskflow.task.model.TaskPriority;
import com.taskflow.task.model.TaskStatus;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, UUID> {
    List<Task> findByOwnerEmailIgnoreCaseOrderByCreatedAtDesc(String ownerEmail);

    long countByOwnerEmailIgnoreCase(String ownerEmail);
    long countByOwnerEmailIgnoreCaseAndStatus(String ownerEmail, TaskStatus status);
    long countByOwnerEmailIgnoreCaseAndPriorityIn(String ownerEmail, List<TaskPriority> priorities);
}
