package com.LuizHenDev.REST_SPRING_BOOT.controller;

import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductionOrderRequest;
import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductionOrderResponse;
import com.LuizHenDev.REST_SPRING_BOOT.model.ProductionOrderStatus;
import com.LuizHenDev.REST_SPRING_BOOT.services.ProductionOrderService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/production-orders")
public class ProductionOrderController {

    private final ProductionOrderService service;

    public ProductionOrderController(ProductionOrderService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<ProductionOrderResponse> create(@RequestBody @Valid ProductionOrderRequest request) {
        ProductionOrderResponse response = service.create(request);
        URI location = URI.create("/production-orders/" + response.id());
        return ResponseEntity.created(location).body(response);
    }

    @GetMapping("/{id}")
    public ProductionOrderResponse findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @GetMapping
    public List<ProductionOrderResponse> findAll(
            @RequestParam(required = false) ProductionOrderStatus status,
            @RequestParam(required = false) Long productId) {
        return service.findAll(status, productId);
    }

    @PatchMapping("/{id}/status")
    public ProductionOrderResponse changeStatus(
            @PathVariable Long id,
            @RequestParam ProductionOrderStatus status) {
        return service.changeStatus(id, status);
    }
}
