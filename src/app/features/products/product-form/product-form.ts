import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { ProductService } from '../../../core/services/product.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
    MatCardModule,
    MatIconModule,
  ],
  template: `
    <section class="form-page">
      <button mat-button class="back-button" type="button" (click)="cancel()">
        <mat-icon>arrow_back</mat-icon>
        Voltar para produtos
      </button>

      <mat-card class="form-card">
        <mat-card-header>
          <div mat-card-avatar class="form-avatar">
            <mat-icon>inventory_2</mat-icon>
          </div>
          <mat-card-title>{{ isEdit() ? 'Editar Produto' : 'Novo Produto' }}</mat-card-title>
          <mat-card-subtitle>Cadastre código, nome e unidade usada na produção.</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Código</mat-label>
              <input matInput formControlName="code" maxlength="30">
              <mat-icon matPrefix>qr_code_2</mat-icon>
              @if (form.get('code')?.hasError('required') && form.get('code')?.touched) {
                <mat-error>Código é obrigatório</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Nome</mat-label>
              <input matInput formControlName="name" maxlength="150">
              <mat-icon matPrefix>label</mat-icon>
              @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
                <mat-error>Nome é obrigatório</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Unidade</mat-label>
              <input matInput formControlName="unit" maxlength="5" placeholder="Ex: UN, KG, MT">
              <mat-icon matPrefix>straighten</mat-icon>
              @if (form.get('unit')?.hasError('required') && form.get('unit')?.touched) {
                <mat-error>Unidade é obrigatória</mat-error>
              }
            </mat-form-field>

            <div class="form-actions">
              <button mat-button type="button" (click)="cancel()">Cancelar</button>
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">
                <mat-icon>{{ isEdit() ? 'save' : 'add' }}</mat-icon>
                {{ isEdit() ? 'Salvar' : 'Criar' }}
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
      background: linear-gradient(135deg, #1d4ed8, #38bdf8);
      color: #fff;
      display: inline-flex;
      justify-content: center;
    }
    mat-card-content {
      padding-top: 24px;
    }
  `]
})
export class ProductFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = signal(false);
  productId?: number;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      code: ['', [Validators.required, Validators.maxLength(30)]],
      name: ['', [Validators.required, Validators.maxLength(150)]],
      unit: ['', [Validators.required, Validators.maxLength(5)]],
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.productId = +id;
      this.productService.findById(this.productId).subscribe(product => {
        this.form.patchValue(product);
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const request = this.form.value;

    const action$ = this.isEdit()
      ? this.productService.update(this.productId!, request)
      : this.productService.create(request);

    action$.subscribe(() => {
      this.snackBar.open(
        this.isEdit() ? 'Produto atualizado com sucesso.' : 'Produto criado com sucesso.',
        'OK',
        { duration: 3000 }
      );
      this.router.navigate(['/products']);
    });
  }

  cancel(): void {
    this.router.navigate(['/products']);
  }
}
