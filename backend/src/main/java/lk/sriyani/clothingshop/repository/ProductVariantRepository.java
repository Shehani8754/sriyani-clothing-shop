package lk.sriyani.clothingshop.repository;

import lk.sriyani.clothingshop.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {
    List<ProductVariant> findByProduct_ProductId(Long productId);
    Optional<ProductVariant> findBySku(String sku);
}
