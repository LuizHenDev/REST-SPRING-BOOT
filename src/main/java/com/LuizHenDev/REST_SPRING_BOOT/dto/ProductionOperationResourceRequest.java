package com.LuizHenDev.REST_SPRING_BOOT.dto;

import jakarta.validation.constraints.Positive;

public record ProductionOperationResourceRequest(
        Long machineId,
        @Positive Integer standardTimeMinutes
) {}
