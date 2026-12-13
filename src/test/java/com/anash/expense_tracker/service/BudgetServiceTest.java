package com.anash.expense_tracker.service;

import com.anash.expense_tracker.dto.AlertLevel;
import com.anash.expense_tracker.dto.BudgetStatusResponse;
import com.anash.expense_tracker.entity.Budget;
import com.anash.expense_tracker.entity.TransactionType;
import com.anash.expense_tracker.entity.User;
import com.anash.expense_tracker.repository.BudgetRepository;
import com.anash.expense_tracker.repository.TransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BudgetServiceTest {

    @Mock
    private BudgetRepository budgetRepository;

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private CurrentUserService currentUserService;

    @InjectMocks
    private BudgetService budgetService;

    @BeforeEach
    void setUp() {
        User user = new User();
        user.setId(1L);
        when(currentUserService.getCurrentUser()).thenReturn(user);
    }

    @ParameterizedTest
    @CsvSource({
            "10000, 7900,  NONE",
            "10000, 8000,  WARNING",
            "10000, 9999,  WARNING",
            "10000, 10000, EXCEEDED",
            "10000, 15000, EXCEEDED"
    })
    void getStatus_returnsCorrectAlertLevel(BigDecimal budgetAmount, BigDecimal spent, AlertLevel expected) {
        Budget budget = new Budget();
        budget.setAmount(budgetAmount);
        when(budgetRepository.findByUserIdAndMonthAndYear(1L, 12, 2026))
                .thenReturn(Optional.of(budget));
        when(transactionRepository.sumAmount(
                eq(1L), eq(TransactionType.EXPENSE), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(spent);

        BudgetStatusResponse status = budgetService.getStatus(12, 2026);

        assertThat(status.budgetSet()).isTrue();
        assertThat(status.alertLevel()).isEqualTo(expected);
    }

    @Test
    void getStatus_withoutBudget_reportsNoBudgetAndNoAlert() {
        when(budgetRepository.findByUserIdAndMonthAndYear(1L, 12, 2026))
                .thenReturn(Optional.empty());
        when(transactionRepository.sumAmount(
                eq(1L), eq(TransactionType.EXPENSE), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(null);

        BudgetStatusResponse status = budgetService.getStatus(12, 2026);

        assertThat(status.budgetSet()).isFalse();
        assertThat(status.alertLevel()).isEqualTo(AlertLevel.NONE);
        assertThat(status.spent()).isEqualByComparingTo("0");
    }
}