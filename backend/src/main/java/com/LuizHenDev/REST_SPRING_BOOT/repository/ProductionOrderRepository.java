package com.LuizHenDev.REST_SPRING_BOOT.repository;

import com.LuizHenDev.REST_SPRING_BOOT.model.ProductionOrder;
import com.LuizHenDev.REST_SPRING_BOOT.model.ProductionOrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ProductionOrderRepository extends JpaRepository<ProductionOrder, Long> {

    boolean existsByNumber(String number);

    boolean existsByNumberAndIdNot(String number, Long id);

    List<ProductionOrder> findByStatus(ProductionOrderStatus status);

    @Query("SELECT po FROM ProductionOrder po JOIN FETCH po.product WHERE po.id = :id")
    Optional<ProductionOrder> findByIdWithProduct(Long id);

    @Query("SELECT po FROM ProductionOrder po JOIN FETCH po.product")
    List<ProductionOrder> findAllWithProduct();

    @Query("""
            SELECT po FROM ProductionOrder po
            JOIN FETCH po.product p
            WHERE (:status IS NULL OR po.status = :status)
              AND (:productId IS NULL OR p.id = :productId)
            """)
    List<ProductionOrder> findAllWithFilters(ProductionOrderStatus status, Long productId);
}
