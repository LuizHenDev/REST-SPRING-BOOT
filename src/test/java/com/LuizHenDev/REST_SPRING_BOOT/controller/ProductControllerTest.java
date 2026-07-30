package com.LuizHenDev.REST_SPRING_BOOT.controller;

import com.LuizHenDev.REST_SPRING_BOOT.dto.ProductResponse;
import com.LuizHenDev.REST_SPRING_BOOT.services.ProductService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ProductController.class)
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ProductService productService;

    @Test
    void createShouldReturn201() throws Exception {
        when(productService.create(any()))
                .thenReturn(new ProductResponse(1L, "PROD-001", "Mesa", "UN", true));

        mockMvc.perform(post("/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"code":"prod-001","name":"Mesa","unit":"un"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/products/1"))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.code").value("PROD-001"));
    }

    @Test
    void createShouldReturn400WhenInvalid() throws Exception {
        mockMvc.perform(post("/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"code":"","name":"","unit":""}
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(productService);
    }

    @Test
    void getProductShouldReturn200() throws Exception {
        when(productService.findById(1L))
                .thenReturn(new ProductResponse(1L, "PROD-001", "Mesa", "UN", true));

        mockMvc.perform(get("/products/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("PROD-001"));
    }

    @Test
    void getProductShouldReturn404() throws Exception {
        when(productService.findById(99L))
                .thenThrow(new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));

        mockMvc.perform(get("/products/99"))
                .andExpect(status().isNotFound());
    }

    @Test
    void getAllShouldReturnList() throws Exception {
        when(productService.findAll(null)).thenReturn(List.of(
                new ProductResponse(1L, "PROD-001", "Mesa", "UN", true),
                new ProductResponse(2L, "PROD-002", "Cadeira", "UN", true)
        ));

        mockMvc.perform(get("/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    void deleteShouldReturn204() throws Exception {
        mockMvc.perform(delete("/products/1"))
                .andExpect(status().isNoContent());
    }
}
