package com.LuizHenDev.REST_SPRING_BOOT.dto;

import com.LuizHenDev.REST_SPRING_BOOT.model.ProductionOrderStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record ProductionOrderResponse(
        Long id,
        String number,
        String productCode,
        String productName,
        BigDecimal plannedQuantity,
        BigDecimal producedQuantity,
        BigDecimal scrapQuantity,
        ProductionOrderStatus status,
        LocalDate plannedStart,
        LocalDate plannedEnd,
        LocalDateTime actualStart,
        LocalDateTime actualEnd,
        List<ProductionOperationResponse> operations
) {}
