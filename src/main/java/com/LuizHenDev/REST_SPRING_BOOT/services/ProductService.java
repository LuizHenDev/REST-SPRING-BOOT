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

    public ProductService(ProductRepository repository){
        this.repository = repository;
    }

    @Transactional
    public ProductResponse create(ProductRequest request){
        String code = request.code().trim().toUpperCase(Locale.ROOT);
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

    @Transactional(readOnly = true)
    public ProductResponse findById(Long id){
        Product product = repository.findById(id)
                .orElseThrow(()-> new ResponseStatusException(HttpStatus.NOT_FOUND,"Product not found" ));
        return toResponse(product);
    }
    @Transactional(readOnly = true)
    public List<ProductResponse> findAll(){
        return repository.findAll().stream().map(this::toResponse).toList();

    }
    private ProductResponse toResponse(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getCode(),
                product.getName(),
                product.getUnit()
        );
    }
}
