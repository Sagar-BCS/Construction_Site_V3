import { Type } from '@angular/core';

export function loadLoginComponent(): Promise<Type<unknown>> {
  return import('./dev-login/dev-login.component').then(
    (m) => m.DevLoginComponent,
  );
}
