import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID, REQUEST } from '@angular/core';
import { isPlatformServer } from '@angular/common';

export const credentialsInterceptor: HttpInterceptorFn = (req, next) => {
  if (isPlatformServer(inject(PLATFORM_ID))) {
    const request = inject(REQUEST, { optional: true });
    const cookie = request?.headers.get('cookie');
    return next(cookie ? req.clone({ setHeaders: { cookie } }) : req);
  }
  return next(req.clone({ withCredentials: true }));
};