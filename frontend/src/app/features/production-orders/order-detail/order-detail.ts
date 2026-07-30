import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import {
  ProductionOrder,
  OrderStatus,
  OperationStatus,
} from '../../../core/models/production-order.model';
import { ProductionOrderService } from '../../../core/services/production-order.service';
import { Machine } from '../../../core/models/machine.model';
import { MachineService } from '../../../core/services/machine.service';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule,
    MatDividerModule,
    MatMenuModule,
    MatProgressBarModule,
    StatusBadgeComponent,
  ],
  template: `
    @if (order(); as order) {
      <section class="page-shell">
      <div class="page-header detail-header">
        <div>
          <p class="eyebrow">Ordem de Produção</p>
          <h1 class="page-title">OP {{ order.number }}</h1>
          <p class="page-subtitle">{{ order.productCode }} - {{ order.productName }}</p>
        </div>
        <div class="header-actions">
          @for (action of availableActions; track action.status) {
            <button mat-flat-button [color]="action.color" (click)="confirmStatusChange(action.status, action.label)">
              {{ action.label }}
            </button>
          }
          <button mat-button (click)="goBack()">
            <mat-icon>arrow_back</mat-icon> Voltar
          </button>
        </div>
      </div>

      <div class="summary-grid">
        <mat-card class="summary-card highlight-card">
          <mat-card-content>
            <div class="summary-icon">
              <mat-icon>flag</mat-icon>
            </div>
            <span class="summary-label">Planejada</span>
            <strong>{{ order.plannedQuantity }}</strong>
          </mat-card-content>
        </mat-card>

        <mat-card class="summary-card">
          <mat-card-content>
            <div class="summary-icon success">
              <mat-icon>precision_manufacturing</mat-icon>
            </div>
            <span class="summary-label">Produzida</span>
            <strong>{{ order.producedQuantity }}</strong>
          </mat-card-content>
        </mat-card>

        <mat-card class="summary-card">
          <mat-card-content>
            <div class="summary-icon warn">
              <mat-icon>report_problem</mat-icon>
            </div>
            <span class="summary-label">Refugo</span>
            <strong>{{ order.scrapQuantity }}</strong>
          </mat-card-content>
        </mat-card>

        <mat-card class="summary-card">
          <mat-card-content>
            <div class="summary-icon info">
              <mat-icon>timeline</mat-icon>
            </div>
            <span class="summary-label">Status</span>
            <app-status-badge [status]="order.status"></app-status-badge>
          </mat-card-content>
        </mat-card>
      </div>

      <mat-card class="progress-card">
        <mat-card-content>
          <div class="progress-header">
            <div>
              <span class="detail-label">Progresso da produção</span>
              <strong>{{ progressPercent }}%</strong>
            </div>
            <span>{{ order.producedQuantity }} de {{ order.plannedQuantity }}</span>
          </div>
          <mat-progress-bar mode="determinate" [value]="progressPercent"></mat-progress-bar>
        </mat-card-content>
      </mat-card>

      <mat-card class="detail-card">
        <mat-card-content>
          <div class="section-title">
            <mat-icon>fact_check</mat-icon>
            <h2>Dados da ordem</h2>
          </div>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">Produto</span>
              <span>{{ order.productCode }} - {{ order.productName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Status</span>
              <app-status-badge [status]="order.status"></app-status-badge>
            </div>
            <div class="detail-item">
              <span class="detail-label">Qtd. Planejada</span>
              <span>{{ order.plannedQuantity }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Qtd. Produzida</span>
              <span>{{ order.producedQuantity }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Qtd. Refugo</span>
              <span>{{ order.scrapQuantity }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Início Planejado</span>
              <span>{{ order.plannedStart }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Fim Planejado</span>
              <span>{{ order.plannedEnd }}</span>
            </div>
            @if (order.actualStart) {
              <div class="detail-item">
                <span class="detail-label">Início Real</span>
                <span>{{ order.actualStart }}</span>
              </div>
            }
            @if (order.actualEnd) {
              <div class="detail-item">
                <span class="detail-label">Fim Real</span>
                <span>{{ order.actualEnd }}</span>
              </div>
            }
          </div>
        </mat-card-content>
      </mat-card>

      <mat-divider class="section-divider"></mat-divider>

      <div class="page-header operations-header">
        <div>
          <p class="eyebrow">Roteiro</p>
          <h2>Operações</h2>
        </div>
      </div>

      @if (order.status === 'PLANNED' || order.status === 'RELEASED') {
        <mat-card class="form-card">
          <mat-card-content>
            <form [formGroup]="operationForm" (ngSubmit)="addOperation()" class="operation-form">
              <mat-form-field appearance="outline">
                <mat-label>Sequência</mat-label>
                <input matInput type="number" formControlName="sequence" min="1">
              </mat-form-field>

              <mat-form-field appearance="outline" class="desc-field">
                <mat-label>Descrição</mat-label>
                <input matInput formControlName="description" maxlength="100">
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Máquina</mat-label>
                <mat-select formControlName="machineId">
                  <mat-option [value]="null">Sem máquina</mat-option>
                  @for (machine of machines(); track machine.id) {
                    <mat-option [value]="machine.id">
                      {{ machine.code }} - {{ machine.name }}
                    </mat-option>
                  }
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline" class="time-field">
                <mat-label>Tempo padrão (min)</mat-label>
                <input matInput type="number" formControlName="standardTimeMinutes" min="1">
              </mat-form-field>

              <button mat-flat-button color="primary" type="submit" [disabled]="operationForm.invalid">
                <mat-icon>add</mat-icon> Adicionar
              </button>
            </form>
          </mat-card-content>
        </mat-card>
      }

      @if (order.operations.length === 0) {
        <mat-card>
          <div class="empty-state">
            <mat-icon>route</mat-icon>
            <strong>Nenhuma operação cadastrada</strong>
            <span>Adicione etapas para montar o roteiro dessa ordem.</span>
          </div>
        </mat-card>
      } @else {
        <div class="operation-timeline">
          @for (op of order.operations; track op.id) {
            <mat-card class="operation-card">
              <mat-card-content>
                <div class="timeline-marker">
                  <span>{{ op.sequence }}</span>
                </div>
                <div class="operation-content">
                  <div class="operation-main">
                    <div>
                      <span class="detail-label">Operação {{ op.sequence }}</span>
                      <h3>{{ op.description }}</h3>
                    </div>
                    <app-status-badge [status]="op.status"></app-status-badge>
                  </div>
                  <div class="operation-meta">
                    <span>Máquina: {{ op.machineCode ? op.machineCode + ' - ' + op.machineName : 'não definida' }}</span>
                    <span>Tempo padrão: {{ op.standardTimeMinutes ? op.standardTimeMinutes + ' min' : 'não definido' }}</span>
                    <span>Início: {{ op.actualStart || 'não iniciado' }}</span>
                    <span>Fim: {{ op.actualEnd || 'não concluído' }}</span>
                  </div>
                </div>
                <button mat-icon-button [matMenuTriggerFor]="statusMenu" class="operation-menu">
                  <mat-icon>more_vert</mat-icon>
                </button>
                <mat-menu #statusMenu="matMenu">
                  @for (action of getOperationActions(op.status); track action.status) {
                    <button mat-menu-item (click)="changeOperationStatus(op.id, action.status)">
                      {{ action.label }}
                    </button>
                  }
                </mat-menu>
              </mat-card-content>
            </mat-card>
          }
        </div>
      }
      </section>
    }
  `,
  styles: [`
    .header-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .summary-grid {
      display: grid;
      gap: 16px;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      margin-bottom: 16px;
    }
    .summary-card mat-card-content {
      display: grid;
      gap: 8px;
      padding: 22px;
    }
    .summary-card strong {
      color: var(--mat-sys-on-surface);
      font-size: 30px;
      letter-spacing: -0.04em;
    }
    .summary-label {
      color: #64748b;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }
    .summary-icon {
      align-items: center;
      background: rgba(25, 118, 210, 0.12);
      border-radius: 16px;
      color: #1565c0;
      display: inline-flex;
      height: 42px;
      justify-content: center;
      width: 42px;
    }
    .summary-icon.success {
      background: rgba(56, 142, 60, 0.14);
      color: #2e7d32;
    }
    .summary-icon.warn {
      background: rgba(245, 124, 0, 0.14);
      color: #ef6c00;
    }
    .summary-icon.info {
      background: rgba(124, 58, 237, 0.14);
      color: #6d28d9;
    }
    .progress-card {
      margin-bottom: 16px;
    }
    .progress-header {
      align-items: center;
      display: flex;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .progress-header div {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .progress-header strong {
      font-size: 26px;
    }
    .detail-card { margin-bottom: 16px; }
    .section-title {
      align-items: center;
      display: flex;
      gap: 10px;
      margin-bottom: 18px;
    }
    .section-title h2 {
      margin: 0;
    }
    .detail-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
    }
    .detail-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .detail-label {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.6);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .section-divider { margin: 24px 0; }
    .form-card { margin-bottom: 16px; }
    .operation-form {
      display: flex;
      gap: 16px;
      align-items: flex-start;
    }
    .desc-field { flex: 1; }
    .time-field {
      width: 180px;
    }
    .operation-timeline {
      display: grid;
      gap: 14px;
      position: relative;
    }
    .operation-card mat-card-content {
      align-items: center;
      display: flex;
      gap: 16px;
      padding: 18px;
    }
    .timeline-marker {
      align-items: center;
      background: linear-gradient(135deg, #1d4ed8, #38bdf8);
      border-radius: 18px;
      color: #fff;
      display: inline-flex;
      font-weight: 900;
      height: 52px;
      justify-content: center;
      min-width: 52px;
      width: 52px;
    }
    .operation-content {
      flex: 1;
    }
    .operation-main {
      align-items: center;
      display: flex;
      gap: 16px;
      justify-content: space-between;
    }
    .operation-main h3 {
      font-size: 18px;
      margin: 4px 0 0;
    }
    .operation-meta {
      color: #64748b;
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      margin-top: 10px;
    }
    h2 { margin: 0; font-size: 20px; }
    @media (max-width: 980px) {
      .summary-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 768px) {
      .summary-grid {
        grid-template-columns: 1fr;
      }
      .detail-header,
      .operations-header,
      .operation-main,
      .operation-form {
        align-items: stretch;
        flex-direction: column;
      }
      .operation-card mat-card-content {
        align-items: flex-start;
      }
    }
  `]
})
export class OrderDetailComponent implements OnInit {
  order = signal<ProductionOrder | undefined>(undefined);
  machines = signal<Machine[]>([]);
  operationForm!: FormGroup;
  operationColumns = ['sequence', 'description', 'status', 'opActions'];

  private orderId!: number;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private orderService: ProductionOrderService,
    private machineService: MachineService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.orderId = +this.route.snapshot.paramMap.get('id')!;
    this.operationForm = this.fb.group({
      sequence: [null, [Validators.required, Validators.min(1)]],
      description: ['', [Validators.required, Validators.maxLength(100)]],
      machineId: [null],
      standardTimeMinutes: [null, Validators.min(1)],
    });
    this.loadOrder();
    this.loadMachines();
  }

  loadOrder(): void {
    this.orderService.findById(this.orderId).subscribe(data => this.order.set(data));
  }

  loadMachines(): void {
    this.machineService.findAll().subscribe(data => this.machines.set(data));
  }

  get progressPercent(): number {
    const order = this.order();
    if (!order || Number(order.plannedQuantity) === 0) return 0;
    return Math.min(100, Math.round((Number(order.producedQuantity) / Number(order.plannedQuantity)) * 100));
  }

  get availableActions(): { status: OrderStatus; label: string; color: string }[] {
    const order = this.order();
    if (!order) return [];
    const map: Record<string, { status: OrderStatus; label: string; color: string }[]> = {
      'PLANNED': [
        { status: 'RELEASED', label: 'Liberar', color: 'primary' },
        { status: 'CANCELLED', label: 'Cancelar', color: 'warn' },
      ],
      'RELEASED': [
        { status: 'IN_PROGRESS', label: 'Iniciar', color: 'primary' },
        { status: 'CANCELLED', label: 'Cancelar', color: 'warn' },
      ],
      'IN_PROGRESS': [
        { status: 'COMPLETED', label: 'Concluir', color: 'primary' },
      ],
    };
    return map[order.status] || [];
  }

  confirmStatusChange(status: OrderStatus, label: string): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Alterar Status',
        message: `Deseja ${label.toLowerCase()} a ordem ${this.order()?.number}?`,
        confirmText: label,
      },
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.orderService.changeStatus(this.orderId, status).subscribe(updated => {
          this.order.set(updated);
          this.snackBar.open(`Ordem ${label.toLowerCase()}da com sucesso.`, 'OK', { duration: 3000 });
        });
      }
    });
  }

  addOperation(): void {
    if (this.operationForm.invalid) return;
    this.orderService.addOperation(this.orderId, this.operationForm.value).subscribe(() => {
      this.snackBar.open('Operação adicionada.', 'OK', { duration: 3000 });
      this.operationForm.reset();
      this.loadOrder();
    });
  }

  getOperationActions(status: string): { status: OperationStatus; label: string }[] {
    const map: Record<string, { status: OperationStatus; label: string }[]> = {
      'PENDING': [{ status: 'READY', label: 'Marcar como Pronta' }],
      'READY': [{ status: 'IN_PROGRESS', label: 'Iniciar' }],
      'IN_PROGRESS': [{ status: 'COMPLETED', label: 'Concluir' }],
    };
    return map[status] || [];
  }

  changeOperationStatus(operationId: number, status: OperationStatus): void {
    this.orderService.changeOperationStatus(this.orderId, operationId, status).subscribe(() => {
      this.snackBar.open('Status da operação alterado.', 'OK', { duration: 3000 });
      this.loadOrder();
    });
  }

  goBack(): void {
    this.router.navigate(['/orders']);
  }
}
