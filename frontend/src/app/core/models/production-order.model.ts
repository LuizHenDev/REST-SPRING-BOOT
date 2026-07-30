export type OrderStatus = 'PLANNED' | 'RELEASED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface ProductionOrder {
  id: number;
  number: string;
  productCode: string;
  productName: string;
  plannedQuantity: number;
  producedQuantity: number;
  scrapQuantity: number;
  status: OrderStatus;
  plannedStart: string;
  plannedEnd: string;
  actualStart: string | null;
  actualEnd: string | null;
  operations: ProductionOperation[];
}

export interface ProductionOrderRequest {
  number: string;
  productId: number;
  plannedQuantity: number;
  plannedStart: string;
  plannedEnd: string;
}

export interface ProductionOperation {
  id: number;
  sequence: number;
  description: string;
  machineId: number | null;
  machineCode: string | null;
  machineName: string | null;
  standardTimeMinutes: number | null;
  status: OperationStatus;
  actualStart: string | null;
  actualEnd: string | null;
}

export interface ProductionOperationRequest {
  sequence: number;
  description: string;
  machineId?: number | null;
  standardTimeMinutes?: number | null;
}

export interface ProductionOperationResourceRequest {
  machineId: number | null;
  standardTimeMinutes: number | null;
}

export type OperationStatus = 'PENDING' | 'READY' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
