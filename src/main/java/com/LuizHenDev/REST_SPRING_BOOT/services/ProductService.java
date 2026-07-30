package com.LuizHenDev.REST_SPRING_BOOT.services;

import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductRequest;
import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductResponse;
import com.LuizHenDev.REST_SPRING_BOOT.model.Product;
import com.LuizHenDev.REST_SPRING_BOOT.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
public class ProductService {

    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        String code = normalizeCode(request.code());
        if (repository.existsByCode(code)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Já existe um produto com o código " + code);
        }
        Product product = new Product();
        product.setCode(code);
        product.setName(request.name().trim());
        product.setUnit(request.unit().trim().toUpperCase(Locale.ROOT));

        Product saved = repository.save(product);
        return toResponse(saved);
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = findActiveOrThrow(id);

        String code = normalizeCode(request.code());
        if (repository.existsByCodeAndIdNot(code, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Já existe outro produto com o código " + code);
        }

        product.setCode(code);
        product.setName(request.name().trim());
        product.setUnit(request.unit().trim().toUpperCase(Locale.ROOT));

        return toResponse(product);
    }

    @Transactional
    public void deactivate(Long id) {
        Product product = findActiveOrThrow(id);
        product.setActive(false);
    }

    @Transactional(readOnly = true)
    public ProductResponse findById(Long id) {
        Product product = findActiveOrThrow(id);
        return toResponse(product);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> findAll(String search) {
        List<Product> products;
        if (search == null || search.isBlank()) {
            products = repository.findByActiveTrue();
        } else {
            products = repository.searchActive(search.trim());
        }
        return products.stream().map(this::toResponse).toList();
    }

    Product findActiveOrThrow(Long id) {
        return repository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
    }

    private ProductResponse toResponse(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getCode(),
                product.getName(),
                product.getUnit(),
                product.isActive()
        );
    }

    private static String normalizeCode(String code) {
        return code.trim().toUpperCase(Locale.ROOT);
    }
}
