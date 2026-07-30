package com.LuizHenDev.REST_SPRING_BOOT.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

@Entity
@Table(
        uniqueConstraints = @UniqueConstraint(
                name = "uk_operation_order_sequence",
                columnNames = {"production_order_id", "sequence"}
        )
)
public class ProductionOperation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "production_order_id", nullable = false)
    @NotNull
    private ProductionOrder productionOrder;

    @NotNull
    @Positive
    @Column(nullable = false)
    private Integer sequence;

    @NotBlank
    @Size(max = 100)
    @Column(nullable = false)
    private String description;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(nullable = false,length = 15)
    private ProductionOperationStatus status = ProductionOperationStatus.PENDING;

    private LocalDateTime actualStart;

    private LocalDateTime actualEnd;
}
