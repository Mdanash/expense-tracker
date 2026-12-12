package com.anash.expense_tracker.util;

import com.anash.expense_tracker.exception.BadRequestException;

import java.time.YearMonth;

public final class DateUtils {

    private DateUtils() {
    }

    public static YearMonth resolveMonth(Integer month, Integer year) {
        YearMonth now = YearMonth.now();
        int resolvedMonth = month == null ? now.getMonthValue() : month;
        int resolvedYear = year == null ? now.getYear() : year;

        if (resolvedMonth < 1 || resolvedMonth > 12) {
            throw new BadRequestException("Month must be between 1 and 12");
        }
        if (resolvedYear < 2000 || resolvedYear > 2100) {
            throw new BadRequestException("Year must be between 2000 and 2100");
        }
        return YearMonth.of(resolvedYear, resolvedMonth);
    }
}