import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="dialog-shell">
      <div class="dialog-icon">
        <mat-icon>warning</mat-icon>
      </div>
      <h2 mat-dialog-title>{{ data.title }}</h2>
    </div>
    <mat-dialog-content class="dialog-content">{{ data.message }}</mat-dialog-content>
    <mat-dialog-actions align="end" class="dialog-actions">
      <button mat-button [mat-dialog-close]="false">{{ data.cancelText || 'Cancelar' }}</button>
      <button mat-flat-button color="warn" [mat-dialog-close]="true">{{ data.confirmText || 'Confirmar' }}</button>
    </mat-dialog-actions>
  `,
  styles: [`
    .dialog-shell {
      align-items: center;
      display: flex;
      gap: 12px;
      padding: 8px 8px 0;
    }
    .dialog-icon {
      align-items: center;
      background: rgba(220, 38, 38, 0.1);
      border-radius: 16px;
      color: #dc2626;
      display: inline-flex;
      height: 44px;
      justify-content: center;
      width: 44px;
    }
    h2 {
      margin: 0;
    }
    .dialog-content {
      color: #64748b;
      padding-top: 10px;
    }
    .dialog-actions {
      padding: 0 24px 20px;
    }
  `],
})
export class ConfirmDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData) {}
}
