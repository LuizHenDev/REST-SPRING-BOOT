package com.LuizHenDev.REST_SPRING_BOOT.repository;

import com.LuizHenDev.REST_SPRING_BOOT.model.Machine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface MachineRepository extends JpaRepository<Machine, Long> {

    boolean existsByCode(String code);

    boolean existsByCodeAndIdNot(String code, Long id);

    Optional<Machine> findByIdAndActiveTrue(Long id);

    List<Machine> findByActiveTrue();

    @Query("""
            SELECT m FROM Machine m
            WHERE m.active = true
              AND (LOWER(m.code) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(m.name) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    List<Machine> searchActive(String search);
}
