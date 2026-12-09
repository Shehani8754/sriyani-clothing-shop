package lk.sriyani.clothingshop.controller;

import jakarta.validation.Valid;
import lk.sriyani.clothingshop.dto.ProductRequest;
import lk.sriyani.clothingshop.dto.ProductResponse;
import lk.sriyani.clothingshop.dto.ProductVariantRequest;
import lk.sriyani.clothingshop.dto.ProductVariantResponse;
import lk.sriyani.clothingshop.service.ProductService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public List<ProductResponse> getAll(@RequestParam(required = false) String category,
                                         @RequestParam(required = false) String badge,
                                         @RequestParam(required = false) String collection) {
        return productService.getAll(category, badge, collection);
    }

    @GetMapping("/{id}")
    public ProductResponse getById(@PathVariable Long id) {
        return productService.getById(id);
    }

    @PostMapping
    public ResponseEntity<ProductResponse> create(@Valid @RequestBody ProductRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.create(request));
    }

    @PutMapping("/{id}")
    public ProductResponse update(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        return productService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/variants")
    public List<ProductVariantResponse> getVariants(@PathVariable Long id) {
        return productService.getVariants(id);
    }

    @PostMapping("/{id}/variants")
    public ResponseEntity<ProductVariantResponse> addVariant(@PathVariable Long id,
                                                               @Valid @RequestBody ProductVariantRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.addVariant(id, request));
    }
}
