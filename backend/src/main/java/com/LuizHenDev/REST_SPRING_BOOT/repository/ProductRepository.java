package com.LuizHenDev.REST_SPRING_BOOT.repository;

import com.LuizHenDev.REST_SPRING_BOOT.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    boolean existsByCode(String code);

    boolean existsByCodeAndIdNot(String code, Long id);

    Optional<Product> findByIdAndActiveTrue(Long id);

    List<Product> findByActiveTrue();

    @Query("""
            SELECT p FROM Product p
            WHERE p.active = true
              AND (LOWER(p.code) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    List<Product> searchActive(String search);
}
