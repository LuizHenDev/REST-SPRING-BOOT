package com.LuizHenDev.REST_SPRING_BOOT.services;

import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductionOrderRequest;
import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductionOrderResponse;
import com.LuizHenDev.REST_SPRING_BOOT.model.Product;
import com.LuizHenDev.REST_SPRING_BOOT.model.ProductionOrder;
import com.LuizHenDev.REST_SPRING_BOOT.model.ProductionOrderStatus;
import com.LuizHenDev.REST_SPRING_BOOT.repository.ProductionOperationRepository;
import com.LuizHenDev.REST_SPRING_BOOT.repository.ProductionOrderRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductionOrderServiceTest {

    @Mock
    private ProductionOrderRepository repository;

    @Mock
    private ProductionOperationRepository operationRepository;

    @Mock
    private ProductService productService;

    @InjectMocks
    private ProductionOrderService service;

    @Test
    void createShouldSaveOrder() {
        ProductionOrderRequest request = new ProductionOrderRequest(
                "OP-001", 1L, BigDecimal.TEN,
                LocalDate.of(2026, 8, 1), LocalDate.of(2026, 8, 15));

        Product product = new Product();
        product.setId(1L);
        product.setCode("PROD-001");
        product.setName("Mesa");
        product.setUnit("UN");

        when(repository.existsByNumber("OP-001")).thenReturn(false);
        when(productService.findActiveOrThrow(1L)).thenReturn(product);
        when(repository.save(any(ProductionOrder.class))).thenAnswer(inv -> {
            ProductionOrder o = inv.getArgument(0);
            o.setId(1L);
            return o;
        });

        ProductionOrderResponse response = service.create(request);

        assertEquals(1L, response.id());
        assertEquals("OP-001", response.number());
        assertEquals(ProductionOrderStatus.PLANNED, response.status());
        verify(repository).save(any());
    }

    @Test
    void createShouldRejectEndBeforeStart() {
        ProductionOrderRequest request = new ProductionOrderRequest(
                "OP-001", 1L, BigDecimal.TEN,
                LocalDate.of(2026, 8, 15), LocalDate.of(2026, 8, 1));

        when(repository.existsByNumber("OP-001")).thenReturn(false);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.create(request));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }

    @Test
    void createShouldRejectDuplicateNumber() {
        when(repository.existsByNumber("OP-001")).thenReturn(true);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.create(new ProductionOrderRequest(
                        "OP-001", 1L, BigDecimal.TEN,
                        LocalDate.of(2026, 8, 1), LocalDate.of(2026, 8, 15))));

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
    }

    @Test
    void changeStatusShouldAllowValidTransition() {
        ProductionOrder order = orderWithStatus(ProductionOrderStatus.PLANNED);
        when(repository.findByIdWithProduct(1L)).thenReturn(Optional.of(order));

        ProductionOrderResponse response = service.changeStatus(1L, ProductionOrderStatus.RELEASED);

        assertEquals(ProductionOrderStatus.RELEASED, response.status());
    }

    @Test
    void changeStatusShouldRejectInvalidTransition() {
        ProductionOrder order = orderWithStatus(ProductionOrderStatus.COMPLETED);
        when(repository.findByIdWithProduct(1L)).thenReturn(Optional.of(order));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.changeStatus(1L, ProductionOrderStatus.PLANNED));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }

    @Test
    void changeStatusShouldRejectCompletionWithPendingOperations() {
        ProductionOrder order = orderWithStatus(ProductionOrderStatus.IN_PROGRESS);
        when(repository.findByIdWithProduct(1L)).thenReturn(Optional.of(order));
        when(operationRepository.existsByProductionOrderIdAndStatusNot(
                eq(1L), any())).thenReturn(true);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> service.changeStatus(1L, ProductionOrderStatus.COMPLETED));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }

    private ProductionOrder orderWithStatus(ProductionOrderStatus status) {
        Product product = new Product();
        product.setId(1L);
        product.setCode("PROD-001");
        product.setName("Mesa");
        product.setUnit("UN");

        ProductionOrder order = new ProductionOrder();
        order.setId(1L);
        order.setNumber("OP-001");
        order.setProduct(product);
        order.setPlannedQuantity(BigDecimal.TEN);
        order.setPlannedStart(LocalDate.of(2026, 8, 1));
        order.setPlannedEnd(LocalDate.of(2026, 8, 15));
        order.setStatus(status);
        return order;
    }
}
