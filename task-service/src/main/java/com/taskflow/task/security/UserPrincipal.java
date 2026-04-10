package com.taskflow.task.security;

import java.util.List;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

public record UserPrincipal(
        String email,
        String role,
        String fullName
) {
    public List<SimpleGrantedAuthority> authorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role));
    }
}
