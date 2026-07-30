package com.LuizHenDev.REST_SPRING_BOOT.services;

import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductRequest;
import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductResponse;
import com.LuizHenDev.REST_SPRING_BOOT.model.Product;
import com.LuizHenDev.REST_SPRING_BOOT.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository repository;

    @InjectMocks
    private ProductService service;

    @Test
    void createShouldNormalizeAndSaveProduct() {
        ProductRequest request = new ProductRequest(" prod-001 ", " Mesa industrial ", " un ");
        when(repository.existsByCode("PROD-001")).thenReturn(false);
        when(repository.save(any(Product.class))).thenAnswer(invocation -> {
            Product p = invocation.getArgument(0);
            p.setId(1L);
            return p;
        });

        ProductResponse response = service.create(request);

        assertEquals(1L, response.id());
        assertEquals("PROD-001", response.code());
        assertEquals("Mesa industrial", response.name());
        assertEquals("UN", response.unit());
        assertTrue(response.active());
        verify(repository).save(any(Product.class));
    }

    @Test
    void createShouldReturnConflictWhenCodeExists() {
        when(repository.existsByCode("PROD-001")).thenReturn(true);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.create(new ProductRequest("prod-001", "Mesa", "un")));

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void updateShouldModifyProduct() {
        Product existing = product(1L, "PROD-001", "Mesa", "UN");
        when(repository.findByIdAndActiveTrue(1L)).thenReturn(Optional.of(existing));
        when(repository.existsByCodeAndIdNot("PROD-002", 1L)).thenReturn(false);

        ProductResponse response = service.update(1L, new ProductRequest("prod-002", "Cadeira", "un"));

        assertEquals("PROD-002", response.code());
        assertEquals("Cadeira", response.name());
    }

    @Test
    void updateShouldReturnConflictWhenCodeBelongsToAnother() {
        Product existing = product(1L, "PROD-001", "Mesa", "UN");
        when(repository.findByIdAndActiveTrue(1L)).thenReturn(Optional.of(existing));
        when(repository.existsByCodeAndIdNot("PROD-002", 1L)).thenReturn(true);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.update(1L, new ProductRequest("prod-002", "Mesa", "un")));

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
    }

    @Test
    void deactivateShouldSetActiveFalse() {
        Product existing = product(1L, "PROD-001", "Mesa", "UN");
        when(repository.findByIdAndActiveTrue(1L)).thenReturn(Optional.of(existing));

        service.deactivate(1L);

        assertFalse(existing.isActive());
    }

    @Test
    void findByIdShouldReturnProduct() {
        when(repository.findByIdAndActiveTrue(1L))
                .thenReturn(Optional.of(product(1L, "PROD-001", "Mesa", "UN")));

        ProductResponse response = service.findById(1L);

        assertEquals(1L, response.id());
        assertEquals("PROD-001", response.code());
    }

    @Test
    void findByIdShouldReturn404WhenNotFound() {
        when(repository.findByIdAndActiveTrue(99L)).thenReturn(Optional.empty());

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.findById(99L));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void findAllShouldReturnOnlyActiveProducts() {
        when(repository.findByActiveTrue()).thenReturn(List.of(
                product(1L, "PROD-001", "Mesa", "UN"),
                product(2L, "PROD-002", "Cadeira", "UN")
        ));

        List<ProductResponse> response = service.findAll(null);

        assertEquals(2, response.size());
    }

    private Product product(Long id, String code, String name, String unit) {
        Product p = new Product();
        p.setId(id);
        p.setCode(code);
        p.setName(name);
        p.setUnit(unit);
        return p;
    }
}
