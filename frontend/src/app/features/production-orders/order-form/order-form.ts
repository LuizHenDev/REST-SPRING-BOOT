import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Product } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { ProductionOrderService } from '../../../core/services/production-order.service';

@Component({
  selector: 'app-order-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatSnackBarModule,
    MatCardModule,
    MatIconModule,
  ],
  template: `
    <section class="form-page order-form-page">
      <button mat-button class="back-button" type="button" (click)="cancel()">
        <mat-icon>arrow_back</mat-icon>
        Voltar para ordens
      </button>

      <mat-card class="form-card">
        <mat-card-header>
          <div mat-card-avatar class="form-avatar">
            <mat-icon>assignment</mat-icon>
          </div>
          <mat-card-title>Nova Ordem de Produção</mat-card-title>
          <mat-card-subtitle>Defina produto, quantidade e janela planejada de produção.</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Número</mat-label>
              <input matInput formControlName="number" maxlength="20">
              <mat-icon matPrefix>tag</mat-icon>
              @if (form.get('number')?.hasError('required') && form.get('number')?.touched) {
                <mat-error>Número é obrigatório</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Produto</mat-label>
              <mat-icon matPrefix>inventory_2</mat-icon>
              <mat-select formControlName="productId">
                @for (product of products(); track product.id) {
                  <mat-option [value]="product.id">
                    {{ product.code }} - {{ product.name }}
                  </mat-option>
                }
              </mat-select>
              @if (form.get('productId')?.hasError('required') && form.get('productId')?.touched) {
                <mat-error>Produto é obrigatório</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Quantidade Planejada</mat-label>
              <input matInput type="number" formControlName="plannedQuantity" min="1">
              <mat-icon matPrefix>scale</mat-icon>
              @if (form.get('plannedQuantity')?.hasError('required') && form.get('plannedQuantity')?.touched) {
                <mat-error>Quantidade é obrigatória</mat-error>
              }
            </mat-form-field>

            <div class="date-row">
              <mat-form-field appearance="outline">
                <mat-label>Início Planejado</mat-label>
                <input matInput [matDatepicker]="startPicker" formControlName="plannedStart">
                <mat-datepicker-toggle matIconSuffix [for]="startPicker"></mat-datepicker-toggle>
                <mat-datepicker #startPicker></mat-datepicker>
                @if (form.get('plannedStart')?.hasError('required') && form.get('plannedStart')?.touched) {
                  <mat-error>Data de início é obrigatória</mat-error>
                }
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Fim Planejado</mat-label>
                <input matInput [matDatepicker]="endPicker" formControlName="plannedEnd">
                <mat-datepicker-toggle matIconSuffix [for]="endPicker"></mat-datepicker-toggle>
                <mat-datepicker #endPicker></mat-datepicker>
                @if (form.get('plannedEnd')?.hasError('required') && form.get('plannedEnd')?.touched) {
                  <mat-error>Data de fim é obrigatória</mat-error>
                }
              </mat-form-field>
            </div>

            <div class="form-actions">
              <button mat-button type="button" (click)="cancel()">Cancelar</button>
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">
                <mat-icon>add_task</mat-icon>
                Criar Ordem
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </section>
  `,
  styles: [`
    .back-button {
      justify-self: start;
    }
    .form-avatar {
      align-items: center;
      background: linear-gradient(135deg, #7c3aed, #1d4ed8);
      color: #fff;
      display: inline-flex;
      justify-content: center;
    }
    mat-card-content {
      padding-top: 24px;
    }
    .date-row {
      display: flex;
      gap: 16px;
    }
    .date-row mat-form-field {
      flex: 1;
    }
    @media (max-width: 768px) {
      .date-row {
        flex-direction: column;
        gap: 0;
      }
    }
  `]
})
export class OrderFormComponent implements OnInit {
  form!: FormGroup;
  products = signal<Product[]>([]);

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private orderService: ProductionOrderService,
    private router: Router,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      number: ['', [Validators.required, Validators.maxLength(20)]],
      productId: [null, Validators.required],
      plannedQuantity: [null, [Validators.required, Validators.min(1)]],
      plannedStart: [null, Validators.required],
      plannedEnd: [null, Validators.required],
    });

    this.productService.findAll().subscribe(data => this.products.set(data));
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const value = this.form.value;
    const request = {
      ...value,
      plannedStart: this.formatDate(value.plannedStart),
      plannedEnd: this.formatDate(value.plannedEnd),
    };

    this.orderService.create(request).subscribe(() => {
      this.snackBar.open('Ordem criada com sucesso.', 'OK', { duration: 3000 });
      this.router.navigate(['/orders']);
    });
  }

  cancel(): void {
    this.router.navigate(['/orders']);
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
