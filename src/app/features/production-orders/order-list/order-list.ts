import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ProductionOrder } from '../../../core/models/production-order.model';
import { ProductionOrderService } from '../../../core/services/production-order.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    StatusBadgeComponent,
  ],
  template: `
    <section class="page-shell">
      <div class="page-header">
        <div>
          <p class="eyebrow">Produção</p>
          <h1 class="page-title">Ordens de Produção</h1>
          <p class="page-subtitle">Planeje, libere e acompanhe o fluxo do chão de fábrica.</p>
        </div>
        <button mat-flat-button color="primary" (click)="goToNew()">
          <mat-icon>add</mat-icon>
          Nova Ordem
        </button>
      </div>

      <mat-card class="table-card">
        <div class="table-toolbar">
          <div>
            <h2>Fila de produção</h2>
            <span class="record-count">{{ orders().length }} ordem(ns)</span>
          </div>
          <button mat-button color="primary" (click)="loadOrders()">
            <mat-icon>refresh</mat-icon>
            Atualizar
          </button>
        </div>

        @if (loading()) {
          <div class="empty-state">
            <mat-spinner diameter="44"></mat-spinner>
            <strong>Carregando ordens...</strong>
          </div>
        } @else if (orders().length === 0) {
          <div class="empty-state">
            <mat-icon>assignment</mat-icon>
            <strong>Nenhuma ordem cadastrada</strong>
            <span>Crie uma ordem para começar o planejamento de produção.</span>
          </div>
        } @else {
          <div class="table-responsive">
            <table mat-table [dataSource]="orders()" class="full-width">
              <ng-container matColumnDef="number">
                <th mat-header-cell *matHeaderCellDef>Número</th>
                <td mat-cell *matCellDef="let o">
                  <span class="order-number">{{ o.number }}</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="product">
                <th mat-header-cell *matHeaderCellDef>Produto</th>
                <td mat-cell *matCellDef="let o">
                  <strong>{{ o.productCode }}</strong>
                  <span class="muted"> - {{ o.productName }}</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="plannedQuantity">
                <th mat-header-cell *matHeaderCellDef>Qtd. Planejada</th>
                <td mat-cell *matCellDef="let o">{{ o.plannedQuantity }}</td>
              </ng-container>

              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Status</th>
                <td mat-cell *matCellDef="let o">
                  <app-status-badge [status]="o.status"></app-status-badge>
                </td>
              </ng-container>

              <ng-container matColumnDef="plannedStart">
                <th mat-header-cell *matHeaderCellDef>Início Planejado</th>
                <td mat-cell *matCellDef="let o">{{ o.plannedStart }}</td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Ações</th>
                <td mat-cell *matCellDef="let o">
                  <button mat-icon-button color="primary" (click)="goToDetail(o.id)" matTooltip="Detalhes">
                    <mat-icon>visibility</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            </table>
          </div>
        }
      </mat-card>
    </section>
  `,
  styles: [`
    .order-number {
      color: var(--mat-sys-on-surface);
      font-weight: 800;
    }
    .muted {
      color: #64748b;
    }
  `]
})
export class OrderListComponent implements OnInit {
  orders = signal<ProductionOrder[]>([]);
  displayedColumns = ['number', 'product', 'plannedQuantity', 'status', 'plannedStart', 'actions'];
  loading = signal(false);

  constructor(
    private orderService: ProductionOrderService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading.set(true);
    this.orderService.findAll().subscribe({
      next: data => this.orders.set(data),
      complete: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
  }

  goToNew(): void {
    this.router.navigate(['/orders/new']);
  }

  goToDetail(id: number): void {
    this.router.navigate(['/orders', id]);
  }
}
