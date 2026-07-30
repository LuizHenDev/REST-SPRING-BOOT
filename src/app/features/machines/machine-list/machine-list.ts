import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Machine } from '../../../core/models/machine.model';
import { MachineService } from '../../../core/services/machine.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-machine-list',
  standalone: true,
  imports: [
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  template: `
    <section class="page-shell">
      <div class="page-header">
        <div>
          <p class="eyebrow">Industrial</p>
          <h1 class="page-title">Máquinas</h1>
          <p class="page-subtitle">Recursos produtivos usados nas operações das ordens.</p>
        </div>
        <button mat-flat-button color="primary" (click)="goToNew()">
          <mat-icon>add</mat-icon>
          Nova Máquina
        </button>
      </div>

      <mat-card class="table-card">
        <div class="table-toolbar">
          <div>
            <h2>Recursos de produção</h2>
            <span class="record-count">{{ machines().length }} máquina(s)</span>
          </div>
          <button mat-button color="primary" (click)="loadMachines()">
            <mat-icon>refresh</mat-icon>
            Atualizar
          </button>
        </div>

        @if (loading()) {
          <div class="empty-state">
            <mat-spinner diameter="44"></mat-spinner>
            <strong>Carregando máquinas...</strong>
          </div>
        } @else if (machines().length === 0) {
          <div class="empty-state">
            <mat-icon>precision_manufacturing</mat-icon>
            <strong>Nenhuma máquina cadastrada</strong>
            <span>Cadastre máquinas para planejar carga de recurso e fila de produção.</span>
          </div>
        } @else {
          <div class="table-responsive">
            <table mat-table [dataSource]="machines()" class="full-width">
              <ng-container matColumnDef="code">
                <th mat-header-cell *matHeaderCellDef>Código</th>
                <td mat-cell *matCellDef="let m">
                  <span class="code-pill">{{ m.code }}</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Nome</th>
                <td mat-cell *matCellDef="let m">{{ m.name }}</td>
              </ng-container>

              <ng-container matColumnDef="type">
                <th mat-header-cell *matHeaderCellDef>Tipo</th>
                <td mat-cell *matCellDef="let m">{{ m.type }}</td>
              </ng-container>

              <ng-container matColumnDef="hourlyCapacity">
                <th mat-header-cell *matHeaderCellDef>Capacidade/h</th>
                <td mat-cell *matCellDef="let m">{{ m.hourlyCapacity }}</td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Ações</th>
                <td mat-cell *matCellDef="let m" class="actions-cell">
                  <button mat-icon-button color="primary" (click)="goToEdit(m.id)" matTooltip="Editar">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button color="warn" (click)="confirmDeactivate(m)" matTooltip="Inativar">
                    <mat-icon>delete</mat-icon>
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
    .code-pill {
      background: rgba(25, 118, 210, 0.1);
      border-radius: 999px;
      color: #1565c0;
      display: inline-flex;
      font-weight: 800;
      padding: 6px 10px;
    }
    .actions-cell {
      white-space: nowrap;
    }
  `]
})
export class MachineListComponent implements OnInit {
  machines = signal<Machine[]>([]);
  loading = signal(false);
  displayedColumns = ['code', 'name', 'type', 'hourlyCapacity', 'actions'];

  constructor(
    private machineService: MachineService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.loadMachines();
  }

  loadMachines(): void {
    this.loading.set(true);
    this.machineService.findAll().subscribe({
      next: data => this.machines.set(data),
      complete: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
  }

  goToNew(): void {
    this.router.navigate(['/machines/new']);
  }

  goToEdit(id: number): void {
    this.router.navigate(['/machines', id, 'edit']);
  }

  confirmDeactivate(machine: Machine): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Inativar Máquina',
        message: `Deseja inativar a máquina "${machine.name}" (${machine.code})?`,
        confirmText: 'Inativar',
      },
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.machineService.deactivate(machine.id).subscribe(() => {
          this.snackBar.open('Máquina inativada com sucesso.', 'OK', { duration: 3000 });
          this.loadMachines();
        });
      }
    });
  }
}
