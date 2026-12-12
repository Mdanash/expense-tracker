package com.anash.expense_tracker.repository;

import com.anash.expense_tracker.dto.CategoryExpenseResponse;
import com.anash.expense_tracker.entity.Transaction;
import com.anash.expense_tracker.entity.TransactionType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TransactionRepository
        extends JpaRepository<Transaction, Long>, JpaSpecificationExecutor<Transaction> {

    @EntityGraph(attributePaths = "category")
    Optional<Transaction> findByIdAndUserId(Long id, Long userId);

    boolean existsByCategoryId(Long categoryId);

    @Query("""
            select sum(t.amount)
            from Transaction t
            where t.user.id = :userId
              and t.type = :type
              and t.transactionDate between :start and :end
            """)
    BigDecimal sumAmount(@Param("userId") Long userId,
                         @Param("type") TransactionType type,
                         @Param("start") LocalDate start,
                         @Param("end") LocalDate end);

    @Query("""
            select new com.anash.expense_tracker.dto.CategoryExpenseResponse(c.name, sum(t.amount))
            from Transaction t join t.category c
            where t.user.id = :userId
              and t.type = :type
              and t.transactionDate between :start and :end
            group by c.id, c.name
            order by sum(t.amount) desc
            """)
    List<CategoryExpenseResponse> sumByCategory(@Param("userId") Long userId,
                                                @Param("type") TransactionType type,
                                                @Param("start") LocalDate start,
                                                @Param("end") LocalDate end);
}