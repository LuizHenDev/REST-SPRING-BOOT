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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ProductController.class)
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ProductService productService;

    @Test
    void createShouldReturnCreatedProduct() throws Exception {
        when(productService.create(any()))
                .thenReturn(new ProductResponse(1L, "PROD-001", "Mesa", "UN"));

        mockMvc.perform(post("/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "code": "prod-001",
                                  "name": "Mesa",
                                  "unit": "un"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "/products/1"))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.code").value("PROD-001"))
                .andExpect(jsonPath("$.name").value("Mesa"))
                .andExpect(jsonPath("$.unit").value("UN"));
    }

    @Test
    void createShouldReturnBadRequestWhenRequestIsInvalid() throws Exception {
        mockMvc.perform(post("/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "code": "",
                                  "name": "",
                                  "unit": ""
                                }
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(productService);
    }

    @Test
    void getProductShouldReturnProduct() throws Exception {
        when(productService.findById(1L))
                .thenReturn(new ProductResponse(1L, "PROD-001", "Mesa", "UN"));

        mockMvc.perform(get("/products/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.code").value("PROD-001"));
    }

    @Test
    void getProductShouldReturnNotFoundWhenProductDoesNotExist() throws Exception {
        when(productService.findById(99L))
                .thenThrow(new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));

        mockMvc.perform(get("/products/99"))
                .andExpect(status().isNotFound());
    }

    @Test
    void getAllProductsShouldReturnProducts() throws Exception {
        when(productService.findAll()).thenReturn(List.of(
                new ProductResponse(1L, "PROD-001", "Mesa", "UN"),
                new ProductResponse(2L, "PROD-002", "Cadeira", "UN")
        ));

        mockMvc.perform(get("/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].code").value("PROD-001"))
                .andExpect(jsonPath("$[1].code").value("PROD-002"));
    }
}
