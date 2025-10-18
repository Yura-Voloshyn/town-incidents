import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  const cloned = req.clone({
    setHeaders: {
      'X-App-Client': 'town-incidents'
    }
  });

  return next(cloned).pipe(
    catchError((error: HttpErrorResponse) => {
      const statusText = error.status ? `${error.status} ${error.statusText}` : 'Unknown';
      const message =
        error.status === 404
          ? `Resource not found (${statusText})`
          : error.status >= 500
            ? `Server error (${statusText})`
            : error.status >= 400
              ? `Request failed (${statusText})`
              : error.message || 'Network error';

      toast.show(`Failed: ${message}`);
      console.error('[HTTP Error]', { status: error.status, statusText: error.statusText, message: error.message, error });

      return throwError(() => error);
    })
  );
};
