package com.LuizHenDev.REST_SPRING_BOOT.services;

import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductionOperationResponse;
import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductionOrderRequest;
import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductionOrderResponse;
import com.LuizHenDev.REST_SPRING_BOOT.model.*;
import com.LuizHenDev.REST_SPRING_BOOT.repository.ProductionOperationRepository;
import com.LuizHenDev.REST_SPRING_BOOT.repository.ProductionOrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class ProductionOrderService {

    private final ProductionOrderRepository repository;
    private final ProductionOperationRepository operationRepository;
    private final ProductService productService;

    private static final Map<ProductionOrderStatus, Set<ProductionOrderStatus>> VALID_TRANSITIONS = Map.of(
            ProductionOrderStatus.PLANNED, Set.of(ProductionOrderStatus.RELEASED, ProductionOrderStatus.CANCELLED),
            ProductionOrderStatus.RELEASED, Set.of(ProductionOrderStatus.IN_PROGRESS, ProductionOrderStatus.CANCELLED),
            ProductionOrderStatus.IN_PROGRESS, Set.of(ProductionOrderStatus.COMPLETED, ProductionOrderStatus.CANCELLED),
            ProductionOrderStatus.COMPLETED, Set.of(),
            ProductionOrderStatus.CANCELLED, Set.of()
    );

    public ProductionOrderService(ProductionOrderRepository repository,
                                  ProductionOperationRepository operationRepository,
                                  ProductService productService) {
        this.repository = repository;
        this.operationRepository = operationRepository;
        this.productService = productService;
    }

    @Transactional
    public ProductionOrderResponse create(ProductionOrderRequest request) {
        if (repository.existsByNumber(request.number().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Já existe uma OP com o número " + request.number());
        }

        if (request.plannedEnd().isBefore(request.plannedStart())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Data de fim não pode ser anterior ao início");
        }

        Product product = productService.findActiveOrThrow(request.productId());

        ProductionOrder order = new ProductionOrder();
        order.setNumber(request.number().trim());
        order.setProduct(product);
        order.setPlannedQuantity(request.plannedQuantity());
        order.setPlannedStart(request.plannedStart());
        order.setPlannedEnd(request.plannedEnd());

        ProductionOrder saved = repository.save(order);
        return toResponse(saved);
    }

    @Transactional
    public ProductionOrderResponse changeStatus(Long id, ProductionOrderStatus newStatus) {
        ProductionOrder order = findOrThrow(id);
        ProductionOrderStatus currentStatus = order.getStatus();

        Set<ProductionOrderStatus> allowed = VALID_TRANSITIONS.getOrDefault(currentStatus, Set.of());
        if (!allowed.contains(newStatus)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Transição inválida: " + currentStatus + " → " + newStatus);
        }

        if (newStatus == ProductionOrderStatus.COMPLETED) {
            boolean hasPending = operationRepository.existsByProductionOrderIdAndStatusNot(
                    id, ProductionOperationStatus.COMPLETED);
            if (hasPending) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Não é possível concluir a OP com operações pendentes");
            }
        }

        if (newStatus == ProductionOrderStatus.IN_PROGRESS && order.getActualStart() == null) {
            order.setActualStart(LocalDateTime.now());
        }
        if (newStatus == ProductionOrderStatus.COMPLETED) {
            order.setActualEnd(LocalDateTime.now());
        }

        order.setStatus(newStatus);
        return toResponse(order);
    }

    @Transactional(readOnly = true)
    public ProductionOrderResponse findById(Long id) {
        ProductionOrder order = repository.findByIdWithProduct(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "OP não encontrada"));
        return toResponse(order);
    }

    @Transactional(readOnly = true)
    public List<ProductionOrderResponse> findAll(ProductionOrderStatus status, Long productId) {
        return repository.findAllWithFilters(status, productId).stream().map(this::toResponse).toList();
    }

    ProductionOrder findOrThrow(Long id) {
        return repository.findByIdWithProduct(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "OP não encontrada"));
    }

    private ProductionOrderResponse toResponse(ProductionOrder order) {
        List<ProductionOperationResponse> ops = order.getOperations().stream()
                .map(this::toOperationResponse)
                .toList();

        return new ProductionOrderResponse(
                order.getId(),
                order.getNumber(),
                order.getProduct().getCode(),
                order.getProduct().getName(),
                order.getPlannedQuantity(),
                order.getProducedQuantity(),
                order.getScrapQuantity(),
                order.getStatus(),
                order.getPlannedStart(),
                order.getPlannedEnd(),
                order.getActualStart(),
                order.getActualEnd(),
                ops
        );
    }

    private ProductionOperationResponse toOperationResponse(ProductionOperation op) {
        return new ProductionOperationResponse(
                op.getId(),
                op.getSequence(),
                op.getDescription(),
                op.getMachine() != null ? op.getMachine().getId() : null,
                op.getMachine() != null ? op.getMachine().getCode() : null,
                op.getMachine() != null ? op.getMachine().getName() : null,
                op.getStandardTimeMinutes(),
                op.getStatus(),
                op.getActualStart(),
                op.getActualEnd()
        );
    }
}
