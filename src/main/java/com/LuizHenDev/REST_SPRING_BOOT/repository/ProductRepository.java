package com.LuizHenDev.REST_SPRING_BOOT.repository;

import com.LuizHenDev.REST_SPRING_BOOT.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
    boolean existsByCodeAndIdNot(String code, Long id);
    boolean existsByCode(String code);

}
