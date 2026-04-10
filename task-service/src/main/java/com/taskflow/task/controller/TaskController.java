package com.taskflow.task.controller;

import com.taskflow.task.dto.TaskRequest;
import com.taskflow.task.dto.TaskResponse;
import com.taskflow.task.service.TaskService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping("/health")
    public String health() {
        return "task-service-ok";
    }

    @GetMapping
    public List<TaskResponse> findAll(@RequestParam(required = false) String q,
                                      @RequestParam(required = false) String status,
                                      @RequestParam(required = false) String priority,
                                      Authentication authentication) {
        return taskService.findAll(q, status, priority, authentication);
    }

    @PostMapping
    public TaskResponse create(@Valid @RequestBody TaskRequest request, Authentication authentication) {
        return taskService.create(request, authentication);
    }

    @PutMapping("/{id}")
    public TaskResponse update(@PathVariable UUID id,
                               @Valid @RequestBody TaskRequest request,
                               Authentication authentication) {
        return taskService.update(id, request, authentication);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id, Authentication authentication) {
        taskService.delete(id, authentication);
    }
}
