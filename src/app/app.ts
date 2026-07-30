import { Component } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
  ],
  template: `
    <mat-toolbar class="toolbar">
      <button mat-icon-button class="menu-button" (click)="sidenav.toggle()">
        <mat-icon>menu</mat-icon>
      </button>
      <div class="brand-mark">
        <mat-icon>factory</mat-icon>
      </div>
      <div class="toolbar-copy">
        <span class="toolbar-title">ERP Industrial</span>
        <span class="toolbar-subtitle">Gestão de produção</span>
      </div>
      <span class="toolbar-spacer"></span>
      <span class="status-pill">
        <mat-icon>bolt</mat-icon>
        Online
      </span>
    </mat-toolbar>

    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav #sidenav mode="side" opened class="sidenav" [class.collapsed]="collapsed">
        <div class="sidenav-header">
          <div class="sidenav-logo">
            <mat-icon>precision_manufacturing</mat-icon>
          </div>
          @if (!collapsed) {
            <div>
              <strong>LU ERP</strong>
              <span>v1.0 estudo</span>
            </div>
          }
        </div>

        <mat-nav-list class="nav-list">
          <a mat-list-item routerLink="/products" routerLinkActive="active-link" [matTooltip]="collapsed ? 'Produtos' : ''">
            <mat-icon matListItemIcon>inventory_2</mat-icon>
            @if (!collapsed) {
              <span matListItemTitle>Produtos</span>
            }
          </a>
          <a mat-list-item routerLink="/machines" routerLinkActive="active-link" [matTooltip]="collapsed ? 'Máquinas' : ''">
            <mat-icon matListItemIcon>precision_manufacturing</mat-icon>
            @if (!collapsed) {
              <span matListItemTitle>Máquinas</span>
            }
          </a>
          <a mat-list-item routerLink="/orders" routerLinkActive="active-link" [matTooltip]="collapsed ? 'Ordens de Produção' : ''">
            <mat-icon matListItemIcon>assignment</mat-icon>
            @if (!collapsed) {
              <span matListItemTitle>Ordens de Produção</span>
            }
          </a>
        </mat-nav-list>

        <button mat-button class="collapse-button" (click)="collapsed = !collapsed">
          <mat-icon>{{ collapsed ? 'chevron_right' : 'chevron_left' }}</mat-icon>
          @if (!collapsed) {
            <span>Recolher menu</span>
          }
        </button>
      </mat-sidenav>

      <mat-sidenav-content class="content">
        <div class="breadcrumb">
          <mat-icon>home</mat-icon>
          <span>ERP</span>
          <mat-icon>chevron_right</mat-icon>
          <strong>{{ currentPage }}</strong>
        </div>
        <main class="route-frame">
          <router-outlet />
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .toolbar {
      background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #38bdf8 100%);
      color: white;
      box-shadow: 0 14px 30px rgba(15, 23, 42, 0.22);
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
    }
    .menu-button {
      margin-right: 8px;
    }
    .brand-mark {
      align-items: center;
      background: rgba(255, 255, 255, 0.16);
      border: 1px solid rgba(255, 255, 255, 0.24);
      border-radius: 14px;
      display: inline-flex;
      height: 40px;
      justify-content: center;
      margin-right: 12px;
      width: 40px;
    }
    .toolbar-copy {
      display: flex;
      flex-direction: column;
      line-height: 1.1;
    }
    .toolbar-title {
      font-size: 19px;
      font-weight: 800;
      letter-spacing: -0.02em;
    }
    .toolbar-subtitle {
      color: rgba(255, 255, 255, 0.72);
      font-size: 12px;
    }
    .toolbar-spacer {
      flex: 1;
    }
    .status-pill {
      align-items: center;
      background: rgba(255, 255, 255, 0.16);
      border: 1px solid rgba(255, 255, 255, 0.24);
      border-radius: 999px;
      display: inline-flex;
      font-size: 13px;
      font-weight: 700;
      gap: 6px;
      padding: 8px 12px;
    }
    .status-pill mat-icon {
      color: #bef264;
      font-size: 18px;
      height: 18px;
      width: 18px;
    }
    .sidenav-container {
      position: absolute;
      top: 64px;
      bottom: 0;
      left: 0;
      right: 0;
    }
    .sidenav {
      background: #ffffff;
      border-right: 1px solid rgba(15, 23, 42, 0.08);
      color: #0f172a;
      display: flex;
      flex-direction: column;
      transition: width 180ms ease;
      width: 264px;
      --mat-list-list-item-label-text-color: #1e293b;
      --mat-list-list-item-leading-icon-color: #475569;
      --mat-list-list-item-hover-label-text-color: #0f172a;
    }
    .sidenav.collapsed {
      width: 84px;
    }
    .sidenav-header {
      align-items: center;
      display: flex;
      gap: 12px;
      padding: 22px 18px;
    }
    .sidenav-logo {
      align-items: center;
      background: linear-gradient(135deg, #1d4ed8, #0284c7);
      border-radius: 18px;
      color: #fff;
      display: inline-flex;
      height: 48px;
      justify-content: center;
      min-width: 48px;
      width: 48px;
    }
    .sidenav-header strong,
    .sidenav-header span {
      display: block;
    }
    .sidenav-header strong {
      color: #0f172a;
      font-size: 15px;
      letter-spacing: -0.01em;
    }
    .sidenav-header span {
      color: #64748b;
      font-size: 12px;
      margin-top: 3px;
    }
    .nav-list {
      flex: 1;
      padding: 8px 12px;
    }
    .nav-list a {
      border-radius: 16px;
      margin-bottom: 8px;
      transition: background-color 160ms ease, color 160ms ease, transform 160ms ease;
    }
    .nav-list a:hover {
      background: rgba(25, 118, 210, 0.1);
      transform: translateX(2px);
    }
    .content {
      height: 100%;
      overflow: auto;
      padding: 24px;
    }
    .active-link {
      background: rgba(25, 118, 210, 0.14) !important;
      --mat-list-list-item-label-text-color: #1565c0;
      --mat-list-list-item-leading-icon-color: #1565c0;
      font-weight: 700;
    }
    .collapse-button {
      border-radius: 16px;
      border-top: 1px solid rgba(15, 23, 42, 0.08);
      color: #475569;
      justify-content: flex-start;
      margin: auto 12px 16px;
      min-height: 44px;
    }
    .breadcrumb {
      align-items: center;
      color: #64748b;
      display: flex;
      font-size: 13px;
      gap: 6px;
      margin-bottom: 18px;
    }
    .breadcrumb mat-icon {
      font-size: 18px;
      height: 18px;
      width: 18px;
    }
    .route-frame {
      margin: 0 auto;
      max-width: 1280px;
      padding-bottom: 48px;
    }
    @media (prefers-color-scheme: dark) {
      .sidenav {
        background: #0f172a;
        border-right-color: rgba(148, 163, 184, 0.18);
        color: #e2e8f0;
        --mat-list-list-item-label-text-color: #e2e8f0;
        --mat-list-list-item-leading-icon-color: #94a3b8;
        --mat-list-list-item-hover-label-text-color: #f8fafc;
      }
      .sidenav-header strong {
        color: #f1f5f9;
      }
      .sidenav-header span {
        color: #94a3b8;
      }
      .nav-list a:hover {
        background: rgba(96, 165, 250, 0.16);
      }
      .active-link {
        background: rgba(96, 165, 250, 0.22) !important;
        --mat-list-list-item-label-text-color: #93c5fd;
        --mat-list-list-item-leading-icon-color: #93c5fd;
      }
      .collapse-button {
        border-top-color: rgba(148, 163, 184, 0.18);
        color: #cbd5e1;
      }
      .breadcrumb {
        color: #94a3b8;
      }
    }
    @media (max-width: 768px) {
      .toolbar-subtitle,
      .status-pill {
        display: none;
      }
      .sidenav {
        width: 260px;
      }
      .sidenav-container {
        top: 56px;
      }
      .content {
        padding: 16px;
      }
    }
  `]
})
export class AppComponent {
  collapsed = false;
  currentPage = 'Produtos';

  constructor(private router: Router) {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => {
        const url = event.urlAfterRedirects;
        if (url.startsWith('/orders/new')) {
          this.currentPage = 'Nova Ordem';
        } else if (url.startsWith('/orders/')) {
          this.currentPage = 'Detalhe da Ordem';
        } else if (url.startsWith('/orders')) {
          this.currentPage = 'Ordens de Produção';
        } else if (url.startsWith('/machines/new')) {
          this.currentPage = 'Nova Máquina';
        } else if (url.includes('/machines/') && url.includes('/edit')) {
          this.currentPage = 'Editar Máquina';
        } else if (url.startsWith('/machines')) {
          this.currentPage = 'Máquinas';
        } else if (url.startsWith('/products/new')) {
          this.currentPage = 'Novo Produto';
        } else if (url.includes('/products/') && url.includes('/edit')) {
          this.currentPage = 'Editar Produto';
        } else {
          this.currentPage = 'Produtos';
        }
      });
  }
}
