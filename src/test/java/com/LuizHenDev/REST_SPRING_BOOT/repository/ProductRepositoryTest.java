package com.LuizHenDev.REST_SPRING_BOOT.repository;

import com.LuizHenDev.REST_SPRING_BOOT.model.Product;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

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

    @Test
    void findByActiveTrueShouldExcludeInactiveProducts() {
        repository.save(product("PROD-001", "Mesa", "UN"));
        Product inactive = product("PROD-002", "Cadeira", "UN");
        inactive.setActive(false);
        repository.save(inactive);

        List<Product> active = repository.findByActiveTrue();

        assertEquals(1, active.size());
        assertEquals("PROD-001", active.get(0).getCode());
    }

    @Test
    void findByIdAndActiveTrueShouldReturnEmptyForInactive() {
        Product p = product("PROD-001", "Mesa", "UN");
        p.setActive(false);
        Product saved = repository.save(p);

        assertTrue(repository.findByIdAndActiveTrue(saved.getId()).isEmpty());
    }

    private Product product(String code, String name, String unit) {
        Product product = new Product();
        product.setCode(code);
        product.setName(name);
        product.setUnit(unit);
        return product;
    }
}
