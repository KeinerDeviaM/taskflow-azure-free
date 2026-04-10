package com.taskflow.auth.dto;

import java.time.Instant;
import java.util.UUID;

public record AdminUserResponse(
        UUID id,
        String email,
        String fullName,
        String role,
        boolean enabled,
        Instant createdAt
) {
}
