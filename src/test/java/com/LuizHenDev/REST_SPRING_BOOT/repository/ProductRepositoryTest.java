package com.LuizHenDev.REST_SPRING_BOOT.repository;

import com.LuizHenDev.REST_SPRING_BOOT.model.Product;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DataJpaTest
@ActiveProfiles("test")
class ProductRepositoryTest {

    @Autowired
    private ProductRepository repository;

    @Test
    void existsByCodeShouldReturnTrueWhenCodeExists() {
        repository.save(product("PROD-001", "Mesa", "UN"));

        assertTrue(repository.existsByCode("PROD-001"));
    }

    @Test
    void existsByCodeShouldReturnFalseWhenCodeDoesNotExist() {
        assertFalse(repository.existsByCode("INEXISTENTE"));
    }

    @Test
    void existsByCodeAndIdNotShouldIgnoreSameProduct() {
        Product saved = repository.save(product("PROD-001", "Mesa", "UN"));

        assertFalse(repository.existsByCodeAndIdNot("PROD-001", saved.getId()));
    }

    @Test
    void existsByCodeAndIdNotShouldFindCodeFromAnotherProduct() {
        repository.save(product("PROD-001", "Mesa", "UN"));
        Product other = repository.save(product("PROD-002", "Cadeira", "UN"));

        assertTrue(repository.existsByCodeAndIdNot("PROD-001", other.getId()));
    }

    private Product product(String code, String name, String unit) {
        Product product = new Product();
        product.setCode(code);
        product.setName(name);
        product.setUnit(unit);
        return product;
    }
}