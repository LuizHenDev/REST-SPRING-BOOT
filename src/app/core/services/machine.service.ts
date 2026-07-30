import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Machine, MachineRequest } from '../models/machine.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class MachineService {
  private readonly url = `${environment.apiUrl}/machines`;

  constructor(private http: HttpClient) {}

  findAll(search?: string): Observable<Machine[]> {
    return this.http.get<Machine[]>(this.url, {
      params: search ? { search } : {},
    });
  }

  findById(id: number): Observable<Machine> {
    return this.http.get<Machine>(`${this.url}/${id}`);
  }

  create(request: MachineRequest): Observable<Machine> {
    return this.http.post<Machine>(this.url, request);
  }

  update(id: number, request: MachineRequest): Observable<Machine> {
    return this.http.put<Machine>(`${this.url}/${id}`, request);
  }

  deactivate(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
