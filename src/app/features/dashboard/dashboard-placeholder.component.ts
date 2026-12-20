import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { LucideHardHat, LucideLogOut } from '@lucide/angular';
import { AuthService } from '../../core/auth/auth.service';
import { PreferencesService } from '../../core/config/preferences.service';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/ui/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { PaginationComponent } from '../../shared/ui/pagination/pagination.component';
import { StatusBadgeComponent } from '../../shared/ui/status-badge/status-badge.component';

@Component({
  selector: 'app-dashboard-placeholder',
  imports: [
    LucideHardHat,
    LucideLogOut,
    StatusBadgeComponent,
    EmptyStateComponent,
    PaginationComponent,
  ],
  templateUrl: './dashboard-placeholder.component.html',
  styleUrl: './dashboard-placeholder.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPlaceholderComponent {
  protected readonly authService = inject(AuthService);
  protected readonly preferences = inject(PreferencesService);
  private readonly dialog = inject(MatDialog);

  protected readonly pageIndex = signal(0);
  protected readonly pageSize = signal(10);
  protected readonly lastConfirmResult = signal<'confirmed' | 'cancelled' | null>(null);

  protected onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  protected openSampleConfirm(): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        title: 'Sign out of BuildCore?',
        message: 'You will return to the sign-in screen and your session token will be cleared.',
        confirmText: 'Sign out',
        cancelText: 'Stay signed in',
        variant: 'warning',
      } satisfies ConfirmDialogData,
    });

    ref.afterClosed().subscribe((confirmed) => {
      this.lastConfirmResult.set(confirmed ? 'confirmed' : 'cancelled');
      if (confirmed) {
        this.authService.logout(true);
      }
    });
  }
}
