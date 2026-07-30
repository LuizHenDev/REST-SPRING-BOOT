package com.LuizHenDev.REST_SPRING_BOOT.services;

import com.LuizHenDev.REST_SPRING_BOOT.dto.MachineRequest;
import com.LuizHenDev.REST_SPRING_BOOT.dto.MachineResponse;
import com.LuizHenDev.REST_SPRING_BOOT.model.Machine;
import com.LuizHenDev.REST_SPRING_BOOT.repository.MachineRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;

@Service
public class MachineService {

    private final MachineRepository repository;

    public MachineService(MachineRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public MachineResponse create(MachineRequest request) {
        String code = normalizeCode(request.code());
        if (repository.existsByCode(code)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Já existe uma máquina com o código " + code);
        }

        Machine machine = new Machine();
        applyRequest(machine, request, code);

        return toResponse(repository.save(machine));
    }

    @Transactional
    public MachineResponse update(Long id, MachineRequest request) {
        Machine machine = findActiveOrThrow(id);
        String code = normalizeCode(request.code());
        if (repository.existsByCodeAndIdNot(code, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Já existe outra máquina com o código " + code);
        }

        applyRequest(machine, request, code);
        return toResponse(machine);
    }

    @Transactional
    public void deactivate(Long id) {
        Machine machine = findActiveOrThrow(id);
        machine.setActive(false);
    }

    @Transactional(readOnly = true)
    public MachineResponse findById(Long id) {
        return toResponse(findActiveOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<MachineResponse> findAll(String search) {
        List<Machine> machines;
        if (search == null || search.isBlank()) {
            machines = repository.findByActiveTrue();
        } else {
            machines = repository.searchActive(search.trim());
        }
        return machines.stream().map(this::toResponse).toList();
    }

    Machine findActiveOrThrow(Long id) {
        return repository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Máquina não encontrada"));
    }

    private void applyRequest(Machine machine, MachineRequest request, String code) {
        machine.setCode(code);
        machine.setName(request.name().trim());
        machine.setType(request.type().trim());
        machine.setHourlyCapacity(request.hourlyCapacity());
    }

    private MachineResponse toResponse(Machine machine) {
        return new MachineResponse(
                machine.getId(),
                machine.getCode(),
                machine.getName(),
                machine.getType(),
                machine.getHourlyCapacity(),
                machine.isActive()
        );
    }

    private static String normalizeCode(String code) {
        return code.trim().toUpperCase(Locale.ROOT);
    }
}
