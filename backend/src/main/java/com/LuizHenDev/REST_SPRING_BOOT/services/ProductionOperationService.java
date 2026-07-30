package com.LuizHenDev.REST_SPRING_BOOT.services;

import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductionOperationRequest;
import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductionOperationResourceRequest;
import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductionOperationResponse;
import com.LuizHenDev.REST_SPRING_BOOT.model.ProductionOperation;
import com.LuizHenDev.REST_SPRING_BOOT.model.ProductionOperationStatus;
import com.LuizHenDev.REST_SPRING_BOOT.model.ProductionOrder;
import com.LuizHenDev.REST_SPRING_BOOT.model.ProductionOrderStatus;
import com.LuizHenDev.REST_SPRING_BOOT.model.Machine;
import com.LuizHenDev.REST_SPRING_BOOT.repository.ProductionOperationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class ProductionOperationService {

    private final ProductionOperationRepository repository;
    private final ProductionOrderService orderService;
    private final MachineService machineService;

    private static final Map<ProductionOperationStatus, Set<ProductionOperationStatus>> VALID_TRANSITIONS = Map.of(
            ProductionOperationStatus.PENDING, Set.of(ProductionOperationStatus.READY, ProductionOperationStatus.CANCELLED),
            ProductionOperationStatus.READY, Set.of(ProductionOperationStatus.IN_PROGRESS, ProductionOperationStatus.CANCELLED),
            ProductionOperationStatus.IN_PROGRESS, Set.of(ProductionOperationStatus.COMPLETED, ProductionOperationStatus.CANCELLED),
            ProductionOperationStatus.COMPLETED, Set.of(),
            ProductionOperationStatus.CANCELLED, Set.of()
    );

    public ProductionOperationService(ProductionOperationRepository repository,
                                      ProductionOrderService orderService,
                                      MachineService machineService) {
        this.repository = repository;
        this.orderService = orderService;
        this.machineService = machineService;
    }

    @Transactional
    public ProductionOperationResponse addOperation(Long orderId, ProductionOperationRequest request) {
        ProductionOrder order = orderService.findOrThrow(orderId);

        if (order.getStatus() != ProductionOrderStatus.PLANNED
                && order.getStatus() != ProductionOrderStatus.RELEASED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Só é possível adicionar operações em OP planejada ou liberada");
        }

        if (repository.existsByProductionOrderIdAndSequence(orderId, request.sequence())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Já existe operação com sequência " + request.sequence() + " nesta OP");
        }

        ProductionOperation operation = new ProductionOperation();
        operation.setProductionOrder(order);
        operation.setSequence(request.sequence());
        operation.setDescription(request.description().trim());
        operation.setStandardTimeMinutes(request.standardTimeMinutes());
        if (request.machineId() != null) {
            Machine machine = machineService.findActiveOrThrow(request.machineId());
            operation.setMachine(machine);
        }

        ProductionOperation saved = repository.save(operation);
        return toResponse(saved);
    }

    @Transactional
    public ProductionOperationResponse changeStatus(Long operationId, ProductionOperationStatus newStatus) {
        ProductionOperation operation = repository.findById(operationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Operação não encontrada"));

        ProductionOrder order = operation.getProductionOrder();
        if (order.getStatus() != ProductionOrderStatus.RELEASED
                && order.getStatus() != ProductionOrderStatus.IN_PROGRESS) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Só é possível alterar operações em OP liberada ou em produção");
        }

        ProductionOperationStatus currentStatus = operation.getStatus();
        Set<ProductionOperationStatus> allowed = VALID_TRANSITIONS.getOrDefault(currentStatus, Set.of());
        if (!allowed.contains(newStatus)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Transição inválida: " + currentStatus + " → " + newStatus);
        }

        if (newStatus == ProductionOperationStatus.IN_PROGRESS) {
            operation.setActualStart(LocalDateTime.now());
        }
        if (newStatus == ProductionOperationStatus.COMPLETED) {
            operation.setActualEnd(LocalDateTime.now());
        }

        operation.setStatus(newStatus);
        return toResponse(operation);
    }

    @Transactional
    public ProductionOperationResponse updateResource(Long operationId, ProductionOperationResourceRequest request) {
        ProductionOperation operation = repository.findById(operationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Operação não encontrada"));

        if (request.machineId() == null) {
            operation.setMachine(null);
        } else {
            Machine machine = machineService.findActiveOrThrow(request.machineId());
            operation.setMachine(machine);
        }

        operation.setStandardTimeMinutes(request.standardTimeMinutes());
        return toResponse(operation);
    }

    @Transactional(readOnly = true)
    public List<ProductionOperationResponse> findByOrderId(Long orderId) {
        return repository.findByProductionOrderIdOrderBySequenceAsc(orderId)
                .stream().map(this::toResponse).toList();
    }

    private ProductionOperationResponse toResponse(ProductionOperation op) {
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
