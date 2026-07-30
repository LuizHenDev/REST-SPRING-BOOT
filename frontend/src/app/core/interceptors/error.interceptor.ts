import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);

  return next(req).pipe(
    catchError((error) => {
      let message = 'Erro inesperado. Tente novamente.';

      if (error.status === 400) {
        message = error.error?.detail || 'Dados inválidos.';
      } else if (error.status === 404) {
        message = error.error?.detail || 'Recurso não encontrado.';
      } else if (error.status === 409) {
        message = error.error?.detail || 'Conflito de dados.';
      } else if (error.status === 0) {
        message = 'Servidor indisponível. Verifique se o backend está rodando.';
      }

      snackBar.open(message, 'Fechar', { duration: 5000, panelClass: 'error-snackbar' });
      return throwError(() => error);
    })
  );
};
