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
import { Product } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-product-list',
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
          <p class="eyebrow">Cadastro</p>
          <h1 class="page-title">Produtos</h1>
          <p class="page-subtitle">Itens disponíveis para ordens de produção.</p>
        </div>
        <button mat-flat-button color="primary" (click)="goToNew()">
          <mat-icon>add</mat-icon>
          Novo Produto
        </button>
      </div>

      <mat-card class="table-card">
        <div class="table-toolbar">
          <div>
            <h2>Catálogo de produtos</h2>
            <span class="record-count">{{ products().length }} registro(s)</span>
          </div>
          <button mat-button color="primary" (click)="loadProducts()">
            <mat-icon>refresh</mat-icon>
            Atualizar
          </button>
        </div>

        @if (loading()) {
          <div class="empty-state">
            <mat-spinner diameter="44"></mat-spinner>
            <strong>Carregando produtos...</strong>
          </div>
        } @else if (products().length === 0) {
          <div class="empty-state">
            <mat-icon>inventory_2</mat-icon>
            <strong>Nenhum produto cadastrado</strong>
            <span>Crie seu primeiro produto para liberar ordens de produção.</span>
          </div>
        } @else {
          <div class="table-responsive">
            <table mat-table [dataSource]="products()" class="full-width">
              <ng-container matColumnDef="code">
                <th mat-header-cell *matHeaderCellDef>Código</th>
                <td mat-cell *matCellDef="let p">
                  <span class="code-pill">{{ p.code }}</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Nome</th>
                <td mat-cell *matCellDef="let p">{{ p.name }}</td>
              </ng-container>

              <ng-container matColumnDef="unit">
                <th mat-header-cell *matHeaderCellDef>Unidade</th>
                <td mat-cell *matCellDef="let p">{{ p.unit }}</td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Ações</th>
                <td mat-cell *matCellDef="let p" class="actions-cell">
                  <button mat-icon-button color="primary" (click)="goToEdit(p.id)" matTooltip="Editar">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button color="warn" (click)="confirmDeactivate(p)" matTooltip="Inativar">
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
export class ProductListComponent implements OnInit {
  products = signal<Product[]>([]);
  displayedColumns = ['code', 'name', 'unit', 'actions'];
  loading = signal(false);

  constructor(
    private productService: ProductService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.productService.findAll().subscribe({
      next: data => this.products.set(data),
      complete: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
  }

  goToNew(): void {
    this.router.navigate(['/products/new']);
  }

  goToEdit(id: number): void {
    this.router.navigate(['/products', id, 'edit']);
  }

  confirmDeactivate(product: Product): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Inativar Produto',
        message: `Deseja inativar o produto "${product.name}" (${product.code})?`,
        confirmText: 'Inativar',
      },
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        this.productService.deactivate(product.id).subscribe(() => {
          this.snackBar.open('Produto inativado com sucesso.', 'OK', { duration: 3000 });
          this.loadProducts();
        });
      }
    });
  }
}
