package lk.sriyani.clothingshop.service;

import lk.sriyani.clothingshop.dto.CategoryRequest;
import lk.sriyani.clothingshop.dto.CategoryResponse;
import lk.sriyani.clothingshop.entity.Category;
import lk.sriyani.clothingshop.exception.DuplicateResourceException;
import lk.sriyani.clothingshop.exception.ResourceNotFoundException;
import lk.sriyani.clothingshop.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<CategoryResponse> getAll() {
        return categoryRepository.findAll().stream().map(this::toResponse).toList();
    }

    public CategoryResponse getById(Long id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        if (categoryRepository.findByCategoryNameIgnoreCase(request.categoryName()).isPresent()) {
            throw new DuplicateResourceException("Category '" + request.categoryName() + "' already exists");
        }
        Category category = Category.builder().categoryName(request.categoryName()).build();
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = findOrThrow(id);
        if (!category.getCategoryName().equalsIgnoreCase(request.categoryName())
                && categoryRepository.findByCategoryNameIgnoreCase(request.categoryName()).isPresent()) {
            throw new DuplicateResourceException("Category '" + request.categoryName() + "' already exists");
        }
        category.setCategoryName(request.categoryName());
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public void delete(Long id) {
        Category category = findOrThrow(id);
        if (!category.getProducts().isEmpty()) {
            throw new IllegalStateException("Cannot delete a category that still has products");
        }
        categoryRepository.delete(category);
    }

    private Category findOrThrow(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));
    }

    private CategoryResponse toResponse(Category category) {
        return new CategoryResponse(category.getCategoryId(), category.getCategoryName());
    }
}
