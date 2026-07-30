package com.LuizHenDev.REST_SPRING_BOOT.dto;

import java.math.BigDecimal;

public record MachineResponse(
        Long id,
        String code,
        String name,
        String type,
        BigDecimal hourlyCapacity,
        boolean active
) {}
