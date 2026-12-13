package com.anash.expense_tracker.service;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    private static final String SECRET = "test-secret-key-that-is-at-least-32-characters-long";
    private static final String OTHER_SECRET = "another-different-secret-key-with-32-plus-chars";

    private final JwtService jwtService = new JwtService(SECRET, 60_000);

    @Test
    void generatedToken_isValidAndContainsTheEmail() {
        String token = jwtService.generateToken("anash@example.com");

        assertThat(jwtService.isTokenValid(token)).isTrue();
        assertThat(jwtService.extractEmail(token)).isEqualTo("anash@example.com");
    }

    @Test
    void tokenSignedWithDifferentKey_isRejected() {
        JwtService attacker = new JwtService(OTHER_SECRET, 60_000);
        String forgedToken = attacker.generateToken("anash@example.com");

        assertThat(jwtService.isTokenValid(forgedToken)).isFalse();
    }

    @Test
    void expiredToken_isRejected() {
        JwtService alreadyExpired = new JwtService(SECRET, -1_000);
        String token = alreadyExpired.generateToken("anash@example.com");

        assertThat(jwtService.isTokenValid(token)).isFalse();
    }

    @Test
    void garbageToken_isRejected() {
        assertThat(jwtService.isTokenValid("this.is.not-a-jwt")).isFalse();
        assertThat(jwtService.isTokenValid("")).isFalse();
    }
}