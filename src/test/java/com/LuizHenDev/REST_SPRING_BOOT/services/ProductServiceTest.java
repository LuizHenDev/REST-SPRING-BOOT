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

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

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
            Product product = invocation.getArgument(0);
            product.setId(1L);
            return product;
        });

        ProductResponse response = service.create(request);

        assertEquals(1L, response.id());
        assertEquals("PROD-001", response.code());
        assertEquals("Mesa industrial", response.name());
        assertEquals("UN", response.unit());
        verify(repository).save(any(Product.class));
    }

    @Test
    void createShouldReturnConflictWhenCodeAlreadyExists() {
        ProductRequest request = new ProductRequest("prod-001", "Mesa", "un");
        when(repository.existsByCode("PROD-001")).thenReturn(true);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.create(request)
        );

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());
        verify(repository, never()).save(any(Product.class));
    }

    @Test
    void findByIdShouldReturnProduct() {
        when(repository.findById(1L))
                .thenReturn(Optional.of(product(1L, "PROD-001", "Mesa", "UN")));

        ProductResponse response = service.findById(1L);

        assertEquals(1L, response.id());
        assertEquals("PROD-001", response.code());
    }

    @Test
    void findByIdShouldReturnNotFoundWhenProductDoesNotExist() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> service.findById(99L)
        );

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
    }

    @Test
    void findAllShouldReturnMappedProducts() {
        when(repository.findAll()).thenReturn(List.of(
                product(1L, "PROD-001", "Mesa", "UN"),
                product(2L, "PROD-002", "Cadeira", "UN")
        ));

        List<ProductResponse> response = service.findAll();

        assertEquals(2, response.size());
        assertEquals("PROD-001", response.get(0).code());
        assertEquals("PROD-002", response.get(1).code());
    }

    private Product product(Long id, String code, String name, String unit) {
        Product product = new Product();
        product.setId(id);
        product.setCode(code);
        product.setName(name);
        product.setUnit(unit);
        return product;
    }
}
