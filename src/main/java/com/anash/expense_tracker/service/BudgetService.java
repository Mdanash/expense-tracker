package com.anash.expense_tracker.service;

import com.anash.expense_tracker.dto.AlertLevel;
import com.anash.expense_tracker.dto.BudgetRequest;
import com.anash.expense_tracker.dto.BudgetStatusResponse;
import com.anash.expense_tracker.entity.Budget;
import com.anash.expense_tracker.entity.TransactionType;
import com.anash.expense_tracker.entity.User;
import com.anash.expense_tracker.repository.BudgetRepository;
import com.anash.expense_tracker.repository.TransactionRepository;
import com.anash.expense_tracker.util.DateUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;

@Service
public class BudgetService {

    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);
    private static final BigDecimal WARNING_THRESHOLD = BigDecimal.valueOf(80);

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;
    private final CurrentUserService currentUserService;

    public BudgetService(BudgetRepository budgetRepository,
                         TransactionRepository transactionRepository,
                         CurrentUserService currentUserService) {
        this.budgetRepository = budgetRepository;
        this.transactionRepository = transactionRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public BudgetStatusResponse setBudget(BudgetRequest request) {
        User user = currentUserService.getCurrentUser();

        Budget budget = budgetRepository
                .findByUserIdAndMonthAndYear(user.getId(), request.month(), request.year())
                .orElseGet(() -> {
                    Budget newBudget = new Budget();
                    newBudget.setUser(user);
                    newBudget.setMonth(request.month());
                    newBudget.setYear(request.year());
                    return newBudget;
                });
        budget.setAmount(request.amount());
        budgetRepository.save(budget);

        return buildStatus(user, YearMonth.of(request.year(), request.month()), budget.getAmount());
    }

    @Transactional(readOnly = true)
    public BudgetStatusResponse getStatus(Integer month, Integer year) {
        YearMonth yearMonth = DateUtils.resolveMonth(month, year);
        User user = currentUserService.getCurrentUser();

        BigDecimal budgetAmount = budgetRepository
                .findByUserIdAndMonthAndYear(user.getId(), yearMonth.getMonthValue(), yearMonth.getYear())
                .map(Budget::getAmount)
                .orElse(null);

        return buildStatus(user, yearMonth, budgetAmount);
    }

    private BudgetStatusResponse buildStatus(User user, YearMonth yearMonth, BigDecimal budgetAmount) {
        BigDecimal spent = transactionRepository.sumAmount(
                user.getId(), TransactionType.EXPENSE, yearMonth.atDay(1), yearMonth.atEndOfMonth());
        if (spent == null) {
            spent = BigDecimal.ZERO;
        }

        if (budgetAmount == null) {
            return new BudgetStatusResponse(
                    yearMonth.getMonthValue(), yearMonth.getYear(), false,
                    null, spent, null, null, AlertLevel.NONE, "No budget set for this month");
        }

        BigDecimal remaining = budgetAmount.subtract(spent);
        BigDecimal percentage = spent.multiply(HUNDRED).divide(budgetAmount, 2, RoundingMode.HALF_UP);

        AlertLevel level;
        String message;
        if (percentage.compareTo(HUNDRED) >= 0) {
            level = AlertLevel.EXCEEDED;
            message = "You have exceeded your monthly budget";
        } else if (percentage.compareTo(WARNING_THRESHOLD) >= 0) {
            level = AlertLevel.WARNING;
            message = "You have used " + percentage.stripTrailingZeros().toPlainString() + "% of your monthly budget";
        } else {
            level = AlertLevel.NONE;
            message = "You are within your budget";
        }

        return new BudgetStatusResponse(
                yearMonth.getMonthValue(), yearMonth.getYear(), true,
                budgetAmount, spent, remaining, percentage, level, message);
    }
}