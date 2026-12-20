import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import {
  LucideCircleQuestionMark,
  LucideTrash,
  LucideTriangleExclamationPoint,
} from '@lucide/angular';

export type ConfirmDialogVariant = 'primary' | 'warning' | 'danger';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmDialogVariant;
}

@Component({
  selector: 'app-confirm-dialog',
  imports: [
    MatDialogModule,
    LucideTrash,
    LucideTriangleExclamationPoint,
    LucideCircleQuestionMark,
  ],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<ConfirmDialogComponent>);
  readonly data = inject<ConfirmDialogData>(MAT_DIALOG_DATA);

  protected readonly variant = computed<ConfirmDialogVariant>(
    () => this.data.variant ?? 'primary',
  );
  protected readonly confirmText = computed(
    () => this.data.confirmText ?? 'Confirm',
  );
  protected readonly cancelText = computed(
    () => this.data.cancelText ?? 'Cancel',
  );

  protected readonly confirmButtonClasses = computed(() => {
    switch (this.variant()) {
      case 'danger':
        return 'bg-red-700 text-white hover:bg-red-800 focus-visible:outline-red-600 dark:bg-red-600 dark:hover:bg-red-500';
      case 'warning':
        return 'bg-amber-600 text-white hover:bg-amber-700 focus-visible:outline-amber-600';
      default:
        return 'bg-blue-700 text-white hover:bg-blue-800 focus-visible:outline-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500';
    }
  });

  protected readonly iconWrapClasses = computed(() => {
    switch (this.variant()) {
      case 'danger':
        return 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300';
      case 'warning':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
      default:
        return 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300';
    }
  });

  protected confirm(): void {
    this.dialogRef.close(true);
  }

  protected cancel(): void {
    this.dialogRef.close(false);
  }
}
