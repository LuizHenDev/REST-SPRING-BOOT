package com.LuizHenDev.REST_SPRING_BOOT.repository;

import com.LuizHenDev.REST_SPRING_BOOT.model.ProductionOperation;
import com.LuizHenDev.REST_SPRING_BOOT.model.ProductionOperationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductionOperationRepository extends JpaRepository<ProductionOperation, Long> {

    List<ProductionOperation> findByProductionOrderIdOrderBySequenceAsc(Long productionOrderId);

    boolean existsByProductionOrderIdAndSequence(Long productionOrderId, Integer sequence);

    boolean existsByProductionOrderIdAndStatusNot(Long productionOrderId, ProductionOperationStatus status);
}
