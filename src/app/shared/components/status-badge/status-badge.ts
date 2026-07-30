import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule, MatChipsModule, MatIconModule],
  template: `
    <mat-chip-set>
      <mat-chip [class]="'status-chip status-' + status.toLowerCase().replace('_', '-')" highlighted>
        <mat-icon>{{ icon }}</mat-icon>
        {{ label }}
      </mat-chip>
    </mat-chip-set>
  `,
  styles: [`
    .status-chip {
      font-weight: 800;
      letter-spacing: 0.01em;
      min-height: 30px;
    }
    mat-icon {
      font-size: 17px;
      height: 17px;
      margin-right: 4px;
      width: 17px;
    }
    .status-planned { --mdc-chip-elevated-container-color: #64748b; --mdc-chip-label-text-color: white; }
    .status-released { --mdc-chip-elevated-container-color: #1976d2; --mdc-chip-label-text-color: white; }
    .status-in-progress {
      --mdc-chip-elevated-container-color: #f57c00;
      --mdc-chip-label-text-color: white;
      animation: pulse 1.8s infinite;
    }
    .status-completed { --mdc-chip-elevated-container-color: #388e3c; --mdc-chip-label-text-color: white; }
    .status-cancelled { --mdc-chip-elevated-container-color: #d32f2f; --mdc-chip-label-text-color: white; }
    .status-pending { --mdc-chip-elevated-container-color: #757575; --mdc-chip-label-text-color: white; }
    .status-ready { --mdc-chip-elevated-container-color: #0288d1; --mdc-chip-label-text-color: white; }
    @keyframes pulse {
      0%, 100% { box-shadow: 0 0 0 rgba(245, 124, 0, 0); }
      50% { box-shadow: 0 0 18px rgba(245, 124, 0, 0.46); }
    }
  `]
})
export class StatusBadgeComponent {
  @Input() status = '';

  get label(): string {
    const labels: Record<string, string> = {
      'PLANNED': 'Planejada',
      'RELEASED': 'Liberada',
      'IN_PROGRESS': 'Em Progresso',
      'COMPLETED': 'Concluída',
      'CANCELLED': 'Cancelada',
      'PENDING': 'Pendente',
      'READY': 'Pronta',
    };
    return labels[this.status] || this.status;
  }

  get icon(): string {
    const icons: Record<string, string> = {
      'PLANNED': 'event_note',
      'RELEASED': 'rocket_launch',
      'IN_PROGRESS': 'play_circle',
      'COMPLETED': 'check_circle',
      'CANCELLED': 'cancel',
      'PENDING': 'schedule',
      'READY': 'task_alt',
    };
    return icons[this.status] || 'info';
  }
}
