import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, Service, inject } from '@angular/core';
import { PreloadingStrategy, Route } from '@angular/router';
import { EMPTY, Observable } from 'rxjs';

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

@Service()
export class NetworkAwarePreloadingStrategy implements PreloadingStrategy {
  private readonly platformId = inject(PLATFORM_ID);

  preload(route: Route, load: () => Observable<unknown>): Observable<unknown> {
    if (route.data?.['preload'] === false) {
      return EMPTY;
    }

    if (this.shouldSkipPreload()) {
      return EMPTY;
    }

    return load();
  }

  private shouldSkipPreload(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return true;
    }

    const nav = navigator as Navigator & { connection?: NetworkInformationLike };
    const connection = nav.connection;
    if (!connection) {
      return false;
    }

    if (connection.saveData) {
      return true;
    }

    return (
      connection.effectiveType === '2g' ||
      connection.effectiveType === 'slow-2g'
    );
  }
}
