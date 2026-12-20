import { Type } from '@angular/core';

export function loadLoginComponent(): Promise<Type<unknown>> {
  return import('./prod-login/prod-login.component').then(
    (m) => m.ProdLoginComponent,
  );
}
