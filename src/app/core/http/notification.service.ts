import { Service, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Service()
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);

  success(message: string, duration = 3500): void {
    this.snackBar.open(message, 'Dismiss', {
      duration,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      politeness: 'polite',
      panelClass: ['bc-snackbar-success'],
    });
  }

  error(message: string, duration = 5000): void {
    this.snackBar.open(message, 'Close', {
      duration,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      politeness: 'assertive',
      panelClass: ['bc-snackbar-error'],
    });
  }

  info(message: string, duration = 3500): void {
    this.snackBar.open(message, 'OK', {
      duration,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      politeness: 'polite',
      panelClass: ['bc-snackbar-info'],
    });
  }
}
