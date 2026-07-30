package com.LuizHenDev.REST_SPRING_BOOT.controller;

import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductionOperationRequest;
import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductionOperationResourceRequest;
import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductionOperationResponse;
import com.LuizHenDev.REST_SPRING_BOOT.model.ProductionOperationStatus;
import com.LuizHenDev.REST_SPRING_BOOT.services.ProductionOperationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/production-orders/{orderId}/operations")
public class ProductionOperationController {

    private final ProductionOperationService service;

    public ProductionOperationController(ProductionOperationService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<ProductionOperationResponse> addOperation(
            @PathVariable Long orderId,
            @RequestBody @Valid ProductionOperationRequest request) {
        ProductionOperationResponse response = service.addOperation(orderId, request);
        URI location = URI.create("/production-orders/" + orderId + "/operations/" + response.id());
        return ResponseEntity.created(location).body(response);
    }

    @GetMapping
    public List<ProductionOperationResponse> findByOrderId(@PathVariable Long orderId) {
        return service.findByOrderId(orderId);
    }

    @PatchMapping("/{operationId}/status")
    public ProductionOperationResponse changeStatus(
            @PathVariable Long orderId,
            @PathVariable Long operationId,
            @RequestParam ProductionOperationStatus status) {
        return service.changeStatus(operationId, status);
    }

    @PutMapping("/{operationId}/resource")
    public ProductionOperationResponse updateResource(
            @PathVariable Long orderId,
            @PathVariable Long operationId,
            @RequestBody @Valid ProductionOperationResourceRequest request) {
        return service.updateResource(operationId, request);
    }
}
