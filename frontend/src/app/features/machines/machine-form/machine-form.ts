import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MachineService } from '../../../core/services/machine.service';

@Component({
  selector: 'app-machine-form',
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
        Voltar para máquinas
      </button>

      <mat-card class="form-card">
        <mat-card-header>
          <div mat-card-avatar class="form-avatar">
            <mat-icon>precision_manufacturing</mat-icon>
          </div>
          <mat-card-title>{{ isEdit() ? 'Editar Máquina' : 'Nova Máquina' }}</mat-card-title>
          <mat-card-subtitle>Cadastre recursos produtivos para operações, carga e fila.</mat-card-subtitle>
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
              <input matInput formControlName="name" maxlength="120">
              <mat-icon matPrefix>label</mat-icon>
              @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
                <mat-error>Nome é obrigatório</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Tipo</mat-label>
              <input matInput formControlName="type" maxlength="60" placeholder="Ex: Corte, Usinagem, Montagem">
              <mat-icon matPrefix>category</mat-icon>
              @if (form.get('type')?.hasError('required') && form.get('type')?.touched) {
                <mat-error>Tipo é obrigatório</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Capacidade por hora</mat-label>
              <input matInput type="number" formControlName="hourlyCapacity" min="0.01" step="0.01">
              <mat-icon matPrefix>speed</mat-icon>
              @if (form.get('hourlyCapacity')?.hasError('required') && form.get('hourlyCapacity')?.touched) {
                <mat-error>Capacidade é obrigatória</mat-error>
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
      background: linear-gradient(135deg, #0f766e, #38bdf8);
      color: #fff;
      display: inline-flex;
      justify-content: center;
    }
    mat-card-content {
      padding-top: 24px;
    }
  `]
})
export class MachineFormComponent implements OnInit {
  form!: FormGroup;
  isEdit = signal(false);
  machineId?: number;

  constructor(
    private fb: FormBuilder,
    private machineService: MachineService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      code: ['', [Validators.required, Validators.maxLength(30)]],
      name: ['', [Validators.required, Validators.maxLength(120)]],
      type: ['', [Validators.required, Validators.maxLength(60)]],
      hourlyCapacity: [null, [Validators.required, Validators.min(0.01)]],
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.machineId = +id;
      this.machineService.findById(this.machineId).subscribe(machine => {
        this.form.patchValue(machine);
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const request = this.form.value;
    const action$ = this.isEdit()
      ? this.machineService.update(this.machineId!, request)
      : this.machineService.create(request);

    action$.subscribe(() => {
      this.snackBar.open(
        this.isEdit() ? 'Máquina atualizada com sucesso.' : 'Máquina criada com sucesso.',
        'OK',
        { duration: 3000 }
      );
      this.router.navigate(['/machines']);
    });
  }

  cancel(): void {
    this.router.navigate(['/machines']);
  }
}
