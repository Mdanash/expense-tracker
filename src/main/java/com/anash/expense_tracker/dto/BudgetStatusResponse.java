package com.anash.expense_tracker.dto;

import java.math.BigDecimal;

public record BudgetStatusResponse(
        int month,
        int year,
        boolean budgetSet,
        BigDecimal budgetAmount,
        BigDecimal spent,
        BigDecimal remaining,
        BigDecimal percentageUsed,
        AlertLevel alertLevel,
        String message
) {
}