package com.taskflow.auth.dto;

public record UserResponse(
        String email,
        String fullName,
        String role
) {
}
