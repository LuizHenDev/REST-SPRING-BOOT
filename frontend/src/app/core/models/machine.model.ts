export interface Machine {
  id: number;
  code: string;
  name: string;
  type: string;
  hourlyCapacity: number;
  active: boolean;
}

export interface MachineRequest {
  code: string;
  name: string;
  type: string;
  hourlyCapacity: number;
}
