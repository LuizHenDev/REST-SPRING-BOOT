package com.LuizHenDev.REST_SPRING_BOOT.dto;

import com.LuizHenDev.REST_SPRING_BOOT.model.ProductionOperationStatus;

import java.time.LocalDateTime;

public record ProductionOperationResponse(
        Long id,
        Integer sequence,
        String description,
        Long machineId,
        String machineCode,
        String machineName,
        Integer standardTimeMinutes,
        ProductionOperationStatus status,
        LocalDateTime actualStart,
        LocalDateTime actualEnd
) {}
