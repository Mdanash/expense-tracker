package com.anash.expense_tracker.dto;

import java.math.BigDecimal;
import java.util.List;

public record SummaryResponse (int month,
                               int year,
                               BigDecimal totalIncome,
                               BigDecimal totalExpense,
                               BigDecimal balance,
                               List<CategoryExpenseResponse> expenseByCategory){
}
