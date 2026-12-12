package com.anash.expense_tracker.dto;

import java.math.BigDecimal;

public record CategoryExpenseResponse(String categoryName, BigDecimal total) {
}