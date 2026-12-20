import { ErrorHandler, Injectable, inject } from '@angular/core';
import { NotificationService } from './notification.service';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private readonly notifications = inject(NotificationService);

  handleError(error: unknown): void {
    console.error('Unhandled application error:', error);
    // Avoid surfacing raw internal errors directly; keep console details for debugging.
    const message =
      error instanceof Error && error.message.includes('ChunkLoadError')
        ? 'A newer version of BuildCore is available. Please reload the page.'
        : 'Something went wrong while updating the view.';
    this.notifications.error(message);
  }
}
