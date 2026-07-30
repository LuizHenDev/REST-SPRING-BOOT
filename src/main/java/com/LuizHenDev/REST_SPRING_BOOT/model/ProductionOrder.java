package com.LuizHenDev.REST_SPRING_BOOT.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
public class ProductionOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private long id;

    @NotBlank
    @Size(max = 20)
    @Column(unique = true, nullable = false)
    private String number;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id",nullable = false)
    private Product product;

    @NotNull
    @Column(precision = 15, scale = 4, nullable = false)
    @Positive
    private BigDecimal plannedQuantity;

    @Column(precision = 15, scale = 4)
    @PositiveOrZero
    @NotNull
    private BigDecimal producedQuantity;

    @Column(precision = 15, scale = 4)
    @PositiveOrZero
    @NotNull
    private BigDecimal scrapQuantity;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private ProductionOrderStatus status = ProductionOrderStatus.PLANNED;


    @NotNull
    @FutureOrPresent
    private LocalDate plannedStart;

    @NotNull
    private LocalDate plannedEnd;

    private LocalDateTime actualStart;

    private LocalDateTime actualEnd;

}
