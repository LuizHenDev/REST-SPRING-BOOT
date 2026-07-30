package com.LuizHenDev.REST_SPRING_BOOT.dto;

public record ProductResponse(
        Long id,
        String code,
        String name,
        String unit,
        boolean active
) {}
