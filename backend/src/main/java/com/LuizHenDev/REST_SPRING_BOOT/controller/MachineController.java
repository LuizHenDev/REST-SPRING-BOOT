package com.LuizHenDev.REST_SPRING_BOOT.controller;

import com.LuizHenDev.REST_SPRING_BOOT.dto.MachineRequest;
import com.LuizHenDev.REST_SPRING_BOOT.dto.MachineResponse;
import com.LuizHenDev.REST_SPRING_BOOT.services.MachineService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/machines")
public class MachineController {

    private final MachineService service;

    public MachineController(MachineService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<MachineResponse> create(@RequestBody @Valid MachineRequest request) {
        MachineResponse response = service.create(request);
        URI location = URI.create("/machines/" + response.id());
        return ResponseEntity.created(location).body(response);
    }

    @GetMapping("/{id}")
    public MachineResponse findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @GetMapping
    public List<MachineResponse> findAll(@RequestParam(required = false) String search) {
        return service.findAll(search);
    }

    @PutMapping("/{id}")
    public MachineResponse update(@PathVariable Long id, @RequestBody @Valid MachineRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deactivate(@PathVariable Long id) {
        service.deactivate(id);
        return ResponseEntity.noContent().build();
    }
}
