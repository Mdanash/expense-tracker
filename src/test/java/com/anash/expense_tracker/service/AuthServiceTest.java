package com.anash.expense_tracker.service;

import com.anash.expense_tracker.dto.AuthResponse;
import com.anash.expense_tracker.dto.RegisterRequest;
import com.anash.expense_tracker.entity.User;
import com.anash.expense_tracker.exception.EmailAlreadyExistsException;
import com.anash.expense_tracker.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtService jwtService;

    @Mock
    private CategoryService categoryService;

    @InjectMocks
    private AuthService authService;

    @Test
    void register_savesUserWithHashedPasswordAndLowercaseEmail() {
        RegisterRequest request = new RegisterRequest("  Anash ", "Anash@Example.COM", "Password@123");
        when(userRepository.existsByEmail("anash@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Password@123")).thenReturn("hashed-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(jwtService.generateToken("anash@example.com")).thenReturn("fake-token");

        AuthResponse response = authService.register(request);

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        User saved = captor.getValue();

        assertThat(saved.getEmail()).isEqualTo("anash@example.com");
        assertThat(saved.getName()).isEqualTo("Anash");
        assertThat(saved.getPassword()).isEqualTo("hashed-password");
        assertThat(saved.getPassword()).isNotEqualTo("Password@123");
        verify(categoryService).createDefaultCategories(saved);
        assertThat(response.token()).isEqualTo("fake-token");
        assertThat(response.tokenType()).isEqualTo("Bearer");
    }

    @Test
    void register_duplicateEmail_throwsAndSavesNothing() {
        when(userRepository.existsByEmail("anash@example.com")).thenReturn(true);

        assertThrows(EmailAlreadyExistsException.class,
                () -> authService.register(new RegisterRequest("Anash", "anash@example.com", "Password@123")));

        verify(userRepository, never()).save(any(User.class));
    }
}