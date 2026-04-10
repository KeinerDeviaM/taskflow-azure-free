package com.taskflow.task.dto;

public record DashboardSummaryResponse(
        long totalTasks,
        long pendingTasks,
        long inProgressTasks,
        long doneTasks,
        long overdueTasks,
        long highPriorityTasks
) {
}
