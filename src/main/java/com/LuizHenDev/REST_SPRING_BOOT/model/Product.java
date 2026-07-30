package com.LuizHenDev.REST_SPRING_BOOT.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Entity
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY )
    private Long id;

    @NotBlank
    @Size(max = 30)
    @Column(unique = true, nullable = false)
    private String code;



    @NotBlank
    @Column(nullable = false, length = 150)
    @Size(max = 150)
    private String name;

    @NotBlank
    @Column(nullable = false, length = 5)
    @Size(max = 5)
    private String unit;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }
}
