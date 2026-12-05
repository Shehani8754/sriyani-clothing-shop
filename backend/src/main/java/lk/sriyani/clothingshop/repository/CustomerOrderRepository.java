package lk.sriyani.clothingshop.repository;

import lk.sriyani.clothingshop.entity.CustomerOrder;
import lk.sriyani.clothingshop.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Long> {
    List<CustomerOrder> findByUser_UserId(Long userId);
    List<CustomerOrder> findByStatus(OrderStatus status);
}
