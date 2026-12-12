package com.anash.expense_tracker.service;

import com.anash.expense_tracker.dto.CategoryRequest;
import com.anash.expense_tracker.dto.CategoryResponse;
import com.anash.expense_tracker.entity.Category;
import com.anash.expense_tracker.entity.User;
import com.anash.expense_tracker.exception.ConflictException;
import com.anash.expense_tracker.exception.ResourceNotFoundException;
import com.anash.expense_tracker.repository.CategoryRepository;
import com.anash.expense_tracker.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    private static final List<String> DEFAULT_CATEGORIES = List.of(
            "Food", "Transport", "Rent", "Shopping", "Bills",
            "Entertainment", "Health", "Salary", "Other");

    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;
    private final CurrentUserService currentUserService;

    public CategoryService(CategoryRepository categoryRepository,
                           TransactionRepository transactionRepository,
                           CurrentUserService currentUserService) {
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getAll() {
        User user = currentUserService.getCurrentUser();
        return categoryRepository.findByUserIdOrderByNameAsc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        User user = currentUserService.getCurrentUser();
        String name = request.name().trim();

        if (categoryRepository.existsByNameAndUserId(name, user.getId())) {
            throw new ConflictException("Category '" + name + "' already exists");
        }

        Category category = new Category();
        category.setName(name);
        category.setUser(user);
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        User user = currentUserService.getCurrentUser();
        Category category = findOwned(id, user);
        String name = request.name().trim();

        boolean nameChanged = !category.getName().equalsIgnoreCase(name);
        if (nameChanged && categoryRepository.existsByNameAndUserId(name, user.getId())) {
            throw new ConflictException("Category '" + name + "' already exists");
        }

        category.setName(name);
        return toResponse(category);
    }

    @Transactional
    public void delete(Long id) {
        User user = currentUserService.getCurrentUser();
        Category category = findOwned(id, user);

        if (transactionRepository.existsByCategoryId(category.getId())) {
            throw new ConflictException("This category is used by transactions and cannot be deleted");
        }
        categoryRepository.delete(category);
    }

    @Transactional
    public void createDefaultCategories(User user) {
        List<Category> categories = DEFAULT_CATEGORIES.stream()
                .map(name -> {
                    Category category = new Category();
                    category.setName(name);
                    category.setUser(user);
                    return category;
                })
                .toList();
        categoryRepository.saveAll(categories);
    }

    private Category findOwned(Long id, User user) {
        return categoryRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
    }

    private CategoryResponse toResponse(Category category) {
        return new CategoryResponse(category.getId(), category.getName());
    }
}