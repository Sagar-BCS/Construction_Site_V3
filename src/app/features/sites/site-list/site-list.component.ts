import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import {
  LucideBuilding,
  LucideCircleExclamationPoint,
  LucideEye,
  LucideHardHat,
  LucideMapPin,
  LucidePencil,
  LucidePlus,
  LucidePower,
  LucideSearch,
  LucideUsers,
  LucideX,
} from '@lucide/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { extractProblemMessage } from '../../../core/http/error.interceptor';
import { NotificationService } from '../../../core/http/notification.service';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../shared/ui/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state/empty-state.component';
import { PaginationComponent } from '../../../shared/ui/pagination/pagination.component';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge.component';
import { SiteFormDialogComponent } from '../site-form-dialog/site-form-dialog.component';
import { SiteUserAssignmentDialogComponent } from '../site-user-assignment-dialog/site-user-assignment-dialog.component';
import { SiteWorkerAssignmentDialogComponent } from '../site-worker-assignment-dialog/site-worker-assignment-dialog.component';
import { SiteListItemResponse, SiteListQuery } from '../site.model';
import { SiteService } from '../site.service';

export type SiteStatusFilter = 'all' | 'active' | 'inactive';

@Component({
  selector: 'app-site-list',
  imports: [
    RouterLink,
    MatTableModule,
    StatusBadgeComponent,
    EmptyStateComponent,
    PaginationComponent,
    LucideBuilding,
    LucidePlus,
    LucideSearch,
    LucideX,
    LucideMapPin,
    LucideEye,
    LucidePencil,
    LucidePower,
    LucideUsers,
    LucideHardHat,
    LucideCircleExclamationPoint,
  ],
  templateUrl: './site-list.component.html',
  styleUrl: './site-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteListComponent {
  private readonly siteService = inject(SiteService);
  private readonly authService = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly notifications = inject(NotificationService);

  protected readonly displayedColumns = [
    'siteName',
    'location',
    'supervisor',
    'manager',
    'crew',
    'status',
    'actions',
  ];

  protected readonly searchInput = signal('');
  protected readonly debouncedSearch = signal('');
  protected readonly statusFilter = signal<SiteStatusFilter>('all');
  protected readonly statusFilterOptions: readonly SiteStatusFilter[] = [
    'all',
    'active',
    'inactive',
  ];
  protected readonly page = signal(1);
  protected readonly pageSize = signal(10);

  protected readonly canManage = computed(() =>
    this.authService.hasAnyRole(['Admin', 'SuperAdmin']),
  );

  protected readonly canManageWorkers = computed(() =>
    this.authService.hasAnyRole(['Admin', 'SuperAdmin', 'Manager']),
  );

  private readonly query = computed<SiteListQuery>(() => ({
    page: this.page(),
    pageSize: this.pageSize(),
    isActive:
      this.statusFilter() === 'active'
        ? true
        : this.statusFilter() === 'inactive'
          ? false
          : null,
    search: this.debouncedSearch(),
  }));

  protected readonly sitesResource = this.siteService.createSitesResource(this.query);

  protected readonly items = computed<SiteListItemResponse[]>(() =>
    this.sitesResource.hasValue()
      ? (this.sitesResource.value()?.items ?? [])
      : [],
  );

  protected readonly totalCount = computed<number>(() =>
    this.sitesResource.hasValue()
      ? (this.sitesResource.value()?.totalCount ?? 0)
      : 0,
  );

  protected readonly errorMessage = computed<string>(() => {
    const err = this.sitesResource.error();
    return err ? extractProblemMessage(err) : '';
  });

  constructor() {
    effect((onCleanup) => {
      const value = this.searchInput();
      const timer = setTimeout(() => {
        if (this.debouncedSearch() !== value) {
          this.debouncedSearch.set(value);
          this.page.set(1);
        }
      }, 220);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected onSearchChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchInput.set(value);
  }

  protected clearSearch(): void {
    this.searchInput.set('');
    this.debouncedSearch.set('');
    this.page.set(1);
  }

  protected setStatusFilter(filter: SiteStatusFilter): void {
    this.statusFilter.set(filter);
    this.page.set(1);
  }

  protected onPageChange(event: PageEvent): void {
    this.page.set(event.pageIndex + 1);
    this.pageSize.set(event.pageSize);
  }

  protected openCreateDialog(): void {
    const ref = this.dialog.open(SiteFormDialogComponent, {
      width: '560px',
      maxWidth: '95vw',
      data: null,
    });
    ref.afterClosed().subscribe((saved) => {
      if (saved) {
        this.sitesResource.reload();
      }
    });
  }

  protected openEditDialog(site: SiteListItemResponse): void {
    const ref = this.dialog.open(SiteFormDialogComponent, {
      width: '560px',
      maxWidth: '95vw',
      data: { siteId: site.siteId },
    });
    ref.afterClosed().subscribe((saved) => {
      if (saved) {
        this.sitesResource.reload();
      }
    });
  }

  protected openUserAssignmentDialog(site: SiteListItemResponse): void {
    const ref = this.dialog.open(SiteUserAssignmentDialogComponent, {
      width: '860px',
      maxWidth: '95vw',
      data: { siteId: site.siteId, siteName: site.siteName },
    });
    ref.afterClosed().subscribe((saved) => {
      if (saved) {
        this.sitesResource.reload();
      }
    });
  }

  protected openWorkerAssignmentDialog(site: SiteListItemResponse): void {
    const ref = this.dialog.open(SiteWorkerAssignmentDialogComponent, {
      width: '860px',
      maxWidth: '95vw',
      data: { siteId: site.siteId, siteName: site.siteName },
    });
    ref.afterClosed().subscribe((saved) => {
      if (saved) {
        this.sitesResource.reload();
      }
    });
  }

  protected confirmToggleStatus(site: SiteListItemResponse): void {
    const nextActive = !site.isActive;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      maxWidth: '95vw',
      data: {
        title: nextActive ? `Activate ${site.siteName}?` : `Deactivate ${site.siteName}?`,
        message: nextActive
          ? 'This site will reappear in active site lists and assignments.'
          : 'Inactive sites remain visible in historical reports but cannot be used for new daily operations.',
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
        await this.siteService.toggleSiteStatus(site.siteId, nextActive);
        this.notifications.success(
          nextActive ? `${site.siteName} activated.` : `${site.siteName} deactivated.`,
        );
        this.sitesResource.reload();
      } catch {
        // Handled globally by errorInterceptor
      }
    });
  }
}
