import { Tab, TabContent, TabList, TabPanel, Tabs } from '@angular/aria/tabs';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import {
  LucideArrowLeft,
  LucideBuilding,
  LucideCircleExclamationPoint,
  LucideExternalLink,
  LucideHardHat,
  LucideInfo,
  LucideMapPin,
  LucidePencil,
  LucidePower,
  LucideUsers,
} from '@lucide/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { PreferencesService } from '../../../core/config/preferences.service';
import { extractProblemMessage } from '../../../core/http/error.interceptor';
import { NotificationService } from '../../../core/http/notification.service';
import { AppDatePipe } from '../../../shared/pipes/app-date.pipe';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../shared/ui/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge.component';
import { SiteFormDialogComponent } from '../site-form-dialog/site-form-dialog.component';
import { SiteUserAssignmentDialogComponent } from '../site-user-assignment-dialog/site-user-assignment-dialog.component';
import { SiteWorkerAssignmentDialogComponent } from '../site-worker-assignment-dialog/site-worker-assignment-dialog.component';
import { SiteService } from '../site.service';

export type SiteDetailTab = 'info' | 'users' | 'workers';

@Component({
  selector: 'app-site-detail',
  imports: [
    RouterLink,
    Tabs,
    TabList,
    Tab,
    TabPanel,
    TabContent,
    MatTableModule,
    StatusBadgeComponent,
    EmptyStateComponent,
    AppDatePipe,
    LucideArrowLeft,
    LucideBuilding,
    LucideMapPin,
    LucideExternalLink,
    LucidePencil,
    LucidePower,
    LucideInfo,
    LucideUsers,
    LucideHardHat,
    LucideCircleExclamationPoint,
  ],
  templateUrl: './site-detail.component.html',
  styleUrl: './site-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteDetailComponent {
  private readonly siteService = inject(SiteService);
  private readonly authService = inject(AuthService);
  protected readonly preferences = inject(PreferencesService);
  private readonly dialog = inject(MatDialog);
  private readonly notifications = inject(NotificationService);

  /** Route parameter `/sites/:id` via withComponentInputBinding() */
  readonly id = input.required<string>();

  protected readonly selectedTab = signal<SiteDetailTab>('info');
  protected readonly userColumns = ['fullName', 'email', 'role'];
  protected readonly workerColumns = ['fullName', 'category', 'subcategoryName'];

  protected readonly siteId = computed<number | null>(() => {
    const parsed = Number(this.id());
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  });

  protected readonly canManage = computed(() =>
    this.authService.hasAnyRole(['Admin', 'SuperAdmin']),
  );

  protected readonly canViewUsers = computed(() =>
    this.authService.hasAnyRole(['Admin', 'SuperAdmin', 'Manager']),
  );

  protected readonly canViewWorkers = computed(() =>
    this.authService.hasAnyRole([
      'Admin',
      'SuperAdmin',
      'Manager',
      'Supervisor',
    ]),
  );

  protected readonly siteResource = this.siteService.createSiteDetailResource(
    this.siteId,
  );
  protected readonly usersResource = this.siteService.createSiteUsersResource(
    this.siteId,
    this.canViewUsers,
  );
  protected readonly workersResource =
    this.siteService.createSiteWorkersResource(
      this.siteId,
      this.canViewWorkers,
    );

  protected readonly site = computed(() =>
    this.siteResource.hasValue() ? (this.siteResource.value() ?? null) : null,
  );

  protected readonly assignedUsers = computed(() =>
    this.usersResource.hasValue()
      ? (this.usersResource.value()?.assignedUsers ?? [])
      : [],
  );

  protected readonly assignedWorkers = computed(() =>
    this.workersResource.hasValue()
      ? (this.workersResource.value()?.assignedWorkers ?? [])
      : [],
  );

  protected readonly assignedWorkerIds = computed(() =>
    this.workersResource.hasValue()
      ? (this.workersResource.value()?.assignedWorkerIds ?? [])
      : [],
  );

  protected readonly siteError = computed(() => {
    if (this.siteId() === null) {
      return 'Invalid site identifier.';
    }
    const err = this.siteResource.error();
    return err ? extractProblemMessage(err) : '';
  });

  protected readonly mapLink = computed<string | null>(() => {
    const s = this.site();
    if (!s) {
      return null;
    }
    const rawUrl = s.googleMapsUrl?.trim();
    if (
      rawUrl &&
      (rawUrl.startsWith('https://') || rawUrl.startsWith('http://'))
    ) {
      return rawUrl;
    }
    if (s.latitude !== null && s.longitude !== null) {
      return `https://maps.google.com/?q=${s.latitude},${s.longitude}`;
    }
    return null;
  });

  protected onTabChange(value: string | undefined): void {
    if (value === 'info' || value === 'users' || value === 'workers') {
      this.selectedTab.set(value);
    }
  }

  protected openEditDialog(): void {
    const id = this.siteId();
    if (!id) {
      return;
    }
    const ref = this.dialog.open(SiteFormDialogComponent, {
      width: '560px',
      maxWidth: '95vw',
      data: { siteId: id },
    });
    ref.afterClosed().subscribe((saved) => {
      if (saved) {
        this.siteResource.reload();
        if (this.canViewUsers()) {
          this.usersResource.reload();
        }
      }
    });
  }

  protected openUserAssignmentDialog(): void {
    const s = this.site();
    if (!s) {
      return;
    }
    const ref = this.dialog.open(SiteUserAssignmentDialogComponent, {
      width: '860px',
      maxWidth: '95vw',
      data: { siteId: s.siteId, siteName: s.siteName },
    });
    ref.afterClosed().subscribe((saved) => {
      if (saved) {
        this.siteResource.reload();
        if (this.canViewUsers()) {
          this.usersResource.reload();
        }
      }
    });
  }

  protected openWorkerAssignmentDialog(): void {
    const s = this.site();
    if (!s) {
      return;
    }
    const ref = this.dialog.open(SiteWorkerAssignmentDialogComponent, {
      width: '860px',
      maxWidth: '95vw',
      data: { siteId: s.siteId, siteName: s.siteName },
    });
    ref.afterClosed().subscribe((saved) => {
      if (saved) {
        this.siteResource.reload();
        if (this.canViewWorkers()) {
          this.workersResource.reload();
        }
      }
    });
  }

  protected confirmToggleStatus(): void {
    const current = this.site();
    if (!current) {
      return;
    }
    const nextActive = !current.isActive;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      maxWidth: '95vw',
      data: {
        title: nextActive
          ? `Activate ${current.siteName}?`
          : `Deactivate ${current.siteName}?`,
        message: nextActive
          ? 'This site will become active for daily attendance and logs.'
          : 'Deactivating hides this site from active operational pickers.',
        confirmText: nextActive ? 'Activate' : 'Deactivate',
        cancelText: 'Cancel',
        variant: nextActive ? 'primary' : 'warning',
      } satisfies ConfirmDialogData,
    });

    ref.afterClosed().subscribe(async (confirmed) => {
      if (!confirmed) {
        return;
      }
      try {
        await this.siteService.toggleSiteStatus(current.siteId, nextActive);
        this.notifications.success(
          nextActive ? 'Site activated.' : 'Site deactivated.',
        );
        this.siteResource.reload();
      } catch {
        // Handled globally by errorInterceptor
      }
    });
  }
}
