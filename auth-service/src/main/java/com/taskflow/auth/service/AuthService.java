package com.taskflow.auth.service;

import com.taskflow.auth.config.AppProperties;
import com.taskflow.auth.dto.AuthResponse;
import com.taskflow.auth.dto.LoginRequest;
import com.taskflow.auth.dto.RefreshRequest;
import com.taskflow.auth.dto.UserResponse;
import com.taskflow.auth.model.AppUser;
import com.taskflow.auth.model.RefreshToken;
import com.taskflow.auth.repository.RefreshTokenRepository;
import com.taskflow.auth.repository.UserRepository;
import com.taskflow.auth.security.JwtService;
import io.jsonwebtoken.Claims;
import java.time.Instant;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final HashService hashService;
    private final AppProperties properties;

    public AuthService(UserRepository userRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       HashService hashService,
                       AppProperties properties) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.hashService = hashService;
        this.properties = properties;
    }

    public AuthResponse login(LoginRequest request) {
        AppUser user = userRepository.findByEmail(request.email().toLowerCase().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas"));

        if (!user.isEnabled() || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas");
        }

        return issueTokens(user);
    }

    public AuthResponse refresh(RefreshRequest request) {
        String refreshToken = request.refreshToken().trim();
        String refreshHash = hashService.sha256(refreshToken);

        RefreshToken stored = refreshTokenRepository.findByTokenHash(refreshHash)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token inválido"));

        if (stored.isRevoked() || stored.getExpiresAt().isBefore(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token expirado o revocado");
        }

        stored.setRevoked(true);
        refreshTokenRepository.save(stored);

        return issueTokens(stored.getUser());
    }

    public UserResponse me(Authentication authentication) {
        String email = String.valueOf(authentication.getPrincipal());
        AppUser user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));

        return toUserResponse(user);
    }

    private AuthResponse issueTokens(AppUser user) {
        String accessToken = jwtService.generateAccessToken(user);
        String refreshTokenRaw = UUID.randomUUID().toString() + UUID.randomUUID();
        String refreshHash = hashService.sha256(refreshTokenRaw);

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setTokenHash(refreshHash);
        refreshToken.setUser(user);
        refreshToken.setExpiresAt(Instant.now().plusMillis(properties.getJwt().getRefreshExpirationMs()));
        refreshTokenRepository.save(refreshToken);

        return new AuthResponse(accessToken, refreshTokenRaw, toUserResponse(user));
    }

    private UserResponse toUserResponse(AppUser user) {
        return new UserResponse(user.getEmail(), user.getFullName(), user.getRole().name());
    }
}
