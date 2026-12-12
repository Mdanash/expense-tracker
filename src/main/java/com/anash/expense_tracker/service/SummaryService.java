package com.anash.expense_tracker.service;

import com.anash.expense_tracker.dto.CategoryExpenseResponse;
import com.anash.expense_tracker.dto.SummaryResponse;
import com.anash.expense_tracker.entity.TransactionType;
import com.anash.expense_tracker.entity.User;
import com.anash.expense_tracker.repository.TransactionRepository;
import com.anash.expense_tracker.util.DateUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
public class SummaryService {

    private final TransactionRepository transactionRepository;
    private final CurrentUserService currentUserService;

    public SummaryService(TransactionRepository transactionRepository,
                          CurrentUserService currentUserService) {
        this.transactionRepository = transactionRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public SummaryResponse getMonthlySummary(Integer month, Integer year) {
        YearMonth yearMonth = DateUtils.resolveMonth(month, year);
        User user = currentUserService.getCurrentUser();
        LocalDate start = yearMonth.atDay(1);
        LocalDate end = yearMonth.atEndOfMonth();

        BigDecimal income = zeroIfNull(
                transactionRepository.sumAmount(user.getId(), TransactionType.INCOME, start, end));
        BigDecimal expense = zeroIfNull(
                transactionRepository.sumAmount(user.getId(), TransactionType.EXPENSE, start, end));
        List<CategoryExpenseResponse> byCategory =
                transactionRepository.sumByCategory(user.getId(), TransactionType.EXPENSE, start, end);

        return new SummaryResponse(
                yearMonth.getMonthValue(), yearMonth.getYear(),
                income, expense, income.subtract(expense), byCategory);
    }

    private BigDecimal zeroIfNull(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }
}