package com.LuizHenDev.REST_SPRING_BOOT.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ProductionOrderRequest(
        @NotBlank @Size(max = 20) String number,
        @NotNull Long productId,
        @NotNull @Positive BigDecimal plannedQuantity,
        @NotNull LocalDate plannedStart,
        @NotNull LocalDate plannedEnd
) {}
