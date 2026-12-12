package com.anash.expense_tracker.service;

import com.anash.expense_tracker.dto.TransactionRequest;
import com.anash.expense_tracker.dto.TransactionResponse;
import com.anash.expense_tracker.entity.Category;
import com.anash.expense_tracker.entity.Transaction;
import com.anash.expense_tracker.entity.User;
import com.anash.expense_tracker.exception.ResourceNotFoundException;
import com.anash.expense_tracker.repository.CategoryRepository;
import com.anash.expense_tracker.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.anash.expense_tracker.exception.BadRequestException;
import com.anash.expense_tracker.repository.TransactionSpecifications;
import org.springframework.data.domain.Sort;
import com.anash.expense_tracker.entity.TransactionType;
import com.anash.expense_tracker.exception.BadRequestException;
import com.anash.expense_tracker.repository.TransactionSpecifications;
import org.springframework.data.domain.Sort;

import java.time.LocalDate;
import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final CurrentUserService currentUserService;

    public TransactionService(TransactionRepository transactionRepository,
                              CategoryRepository categoryRepository,
                              CurrentUserService currentUserService) {
        this.transactionRepository = transactionRepository;
        this.categoryRepository = categoryRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> getAll(LocalDate from, LocalDate to,
                                            Long categoryId, TransactionType type) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new BadRequestException("'from' date must not be after 'to' date");
        }

        User user = currentUserService.getCurrentUser();
        Sort sort = Sort.by(Sort.Direction.DESC, "transactionDate", "id");

        return transactionRepository
                .findAll(TransactionSpecifications.withFilters(user.getId(), from, to, categoryId, type), sort)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TransactionResponse getById(Long id) {
        User user = currentUserService.getCurrentUser();
        return toResponse(findOwned(id, user));
    }

    @Transactional
    public TransactionResponse create(TransactionRequest request) {
        User user = currentUserService.getCurrentUser();

        Transaction transaction = new Transaction();
        transaction.setUser(user);
        applyRequest(transaction, request, user);

        return toResponse(transactionRepository.save(transaction));
    }

    @Transactional
    public TransactionResponse update(Long id, TransactionRequest request) {
        User user = currentUserService.getCurrentUser();
        Transaction transaction = findOwned(id, user);

        applyRequest(transaction, request, user);
        return toResponse(transaction);
    }

    @Transactional
    public void delete(Long id) {
        User user = currentUserService.getCurrentUser();
        transactionRepository.delete(findOwned(id, user));
    }

    private void applyRequest(Transaction transaction, TransactionRequest request, User user) {
        Category category = categoryRepository.findByIdAndUserId(request.categoryId(), user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        transaction.setAmount(request.amount());
        transaction.setType(request.type());
        transaction.setDescription(request.description() == null ? null : request.description().trim());
        transaction.setTransactionDate(request.transactionDate());
        transaction.setCategory(category);
    }

    private Transaction findOwned(Long id, User user) {
        return transactionRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));
    }

    private TransactionResponse toResponse(Transaction transaction) {
        return new TransactionResponse(
                transaction.getId(),
                transaction.getAmount(),
                transaction.getType(),
                transaction.getDescription(),
                transaction.getTransactionDate(),
                transaction.getCategory().getId(),
                transaction.getCategory().getName());
    }
}