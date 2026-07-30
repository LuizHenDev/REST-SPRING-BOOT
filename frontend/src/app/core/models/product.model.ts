export interface Product {
  id: number;
  code: string;
  name: string;
  unit: string;
  active: boolean;
}

export interface ProductRequest {
  code: string;
  name: string;
  unit: string;
}
