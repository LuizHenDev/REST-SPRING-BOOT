package com.LuizHenDev.REST_SPRING_BOOT.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record ProductionOperationRequest(
        @NotNull @Positive Integer sequence,
        @NotBlank @Size(max = 100) String description,
        Long machineId,
        @Positive Integer standardTimeMinutes
) {}
