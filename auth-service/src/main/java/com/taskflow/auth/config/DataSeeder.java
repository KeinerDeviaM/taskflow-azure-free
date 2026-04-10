package com.taskflow.auth.config;

import com.taskflow.auth.model.AppUser;
import com.taskflow.auth.model.Role;
import com.taskflow.auth.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedUsers(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.findByEmail("admin@taskflow.local").isEmpty()) {
                AppUser admin = new AppUser();
                admin.setEmail("admin@taskflow.local");
                admin.setFullName("TaskFlow Admin");
                admin.setRole(Role.ADMIN);
                admin.setPasswordHash(passwordEncoder.encode("Admin123*"));
                userRepository.save(admin);
            }

            if (userRepository.findByEmail("user@taskflow.local").isEmpty()) {
                AppUser user = new AppUser();
                user.setEmail("user@taskflow.local");
                user.setFullName("TaskFlow User");
                user.setRole(Role.USER);
                user.setPasswordHash(passwordEncoder.encode("User123*"));
                userRepository.save(user);
            }
        };
    }
}
