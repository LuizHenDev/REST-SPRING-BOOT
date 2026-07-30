import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ProductionOrder,
  ProductionOrderRequest,
  OrderStatus,
  ProductionOperation,
  ProductionOperationRequest,
  ProductionOperationResourceRequest,
  OperationStatus,
} from '../models/production-order.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProductionOrderService {
  private readonly url = `${environment.apiUrl}/production-orders`;

  constructor(private http: HttpClient) {}

  findAll(): Observable<ProductionOrder[]> {
    return this.http.get<ProductionOrder[]>(this.url);
  }

  findById(id: number): Observable<ProductionOrder> {
    return this.http.get<ProductionOrder>(`${this.url}/${id}`);
  }

  create(request: ProductionOrderRequest): Observable<ProductionOrder> {
    return this.http.post<ProductionOrder>(this.url, request);
  }

  changeStatus(id: number, status: OrderStatus): Observable<ProductionOrder> {
    return this.http.patch<ProductionOrder>(`${this.url}/${id}/status`, null, {
      params: { status },
    });
  }

  findOperations(orderId: number): Observable<ProductionOperation[]> {
    return this.http.get<ProductionOperation[]>(`${this.url}/${orderId}/operations`);
  }

  addOperation(orderId: number, request: ProductionOperationRequest): Observable<ProductionOperation> {
    return this.http.post<ProductionOperation>(`${this.url}/${orderId}/operations`, request);
  }

  updateOperationResource(
    orderId: number,
    operationId: number,
    request: ProductionOperationResourceRequest
  ): Observable<ProductionOperation> {
    return this.http.put<ProductionOperation>(
      `${this.url}/${orderId}/operations/${operationId}/resource`,
      request
    );
  }

  changeOperationStatus(orderId: number, operationId: number, status: OperationStatus): Observable<ProductionOperation> {
    return this.http.patch<ProductionOperation>(
      `${this.url}/${orderId}/operations/${operationId}/status`,
      null,
      { params: { status } }
    );
  }
}
