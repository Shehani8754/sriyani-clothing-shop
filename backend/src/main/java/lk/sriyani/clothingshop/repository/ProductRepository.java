package lk.sriyani.clothingshop.repository;

import lk.sriyani.clothingshop.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByCategory_CategoryId(Long categoryId);
    List<Product> findByCollectionIgnoreCase(String collection);
    List<Product> findByBadgeIgnoreCase(String badge);
    Optional<Product> findByProductCode(String productCode);
}
