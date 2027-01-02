import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import {
  LucideBuilding,
  LucideCalendar,
  LucideCircleCheck,
  LucideCircleExclamationPoint,
  LucideClock,
  LucideExternalLink,
  LucideHardHat,
  LucideMapPin,
  LucidePackage,
  LucidePlus,
  LucideReceipt,
  LucideRefreshCw,
  LucideTractor,
} from '@lucide/angular';
import { AuthService } from '../../core/auth/auth.service';
import { PreferencesService } from '../../core/config/preferences.service';
import { extractProblemMessage } from '../../core/http/error.interceptor';
import { AppDatePipe } from '../../shared/pipes/app-date.pipe';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import {
  StatusBadgeComponent,
  StatusBadgeVariant,
} from '../../shared/ui/status-badge/status-badge.component';
import {
  AddWorkScheduleDialogComponent,
  AddWorkScheduleDialogData,
} from './add-work-schedule-dialog/add-work-schedule-dialog.component';
import {
  DashboardSiteOption,
  DashboardSummaryResponse,
} from './dashboard.model';
import { DashboardService } from './dashboard.service';

@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink,
    MatTableModule,
    StatusBadgeComponent,
    EmptyStateComponent,
    AppDatePipe,
    LucideBuilding,
    LucideMapPin,
    LucideExternalLink,
    LucideHardHat,
    LucideClock,
    LucideCalendar,
    LucidePlus,
    LucideTractor,
    LucideReceipt,
    LucidePackage,
    LucideCircleCheck,
    LucideCircleExclamationPoint,
    LucideRefreshCw,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private readonly dashboardService = inject(DashboardService);
  private readonly authService = inject(AuthService);
  protected readonly preferences = inject(PreferencesService);
  private readonly dialog = inject(MatDialog);

  protected readonly siteSummaryColumns = [
    'siteName',
    'supervisor',
    'crew',
    'todayShift',
    'attendance',
    'actions',
  ];

  protected readonly summaryResource =
    this.dashboardService.createSummaryResource();

  protected readonly summary = computed<DashboardSummaryResponse | null>(() =>
    this.summaryResource.hasValue()
      ? (this.summaryResource.value() ?? null)
      : null,
  );

  protected readonly errorMessage = computed<string>(() => {
    const err = this.summaryResource.error();
    return err ? extractProblemMessage(err) : '';
  });

  protected readonly displayName = computed(() => {
    const user = this.authService.currentUser();
    return user?.fullName?.trim() || user?.email?.trim() || 'User';
  });

  protected readonly canManageSchedule = computed(() =>
    this.authService.hasAnyRole([
      'Supervisor',
      'Manager',
      'Admin',
      'SuperAdmin',
    ]),
  );

  protected readonly canOpenSites = computed(() =>
    this.authService.hasAnyRole(['Manager', 'Admin', 'SuperAdmin']),
  );

  protected readonly attendanceBadge = computed<{
    label: string;
    variant: StatusBadgeVariant;
  }>(() => {
    const status = this.summary()?.todayAttendance?.status ?? '';
    if (status === 'Checked In') {
      return { label: 'Checked In', variant: 'success' };
    }
    if (status === 'Checked Out') {
      return { label: 'Checked Out', variant: 'info' };
    }
    return { label: 'Not Checked In', variant: 'neutral' };
  });

  protected readonly workedDurationLabel = computed<string>(() => {
    const mins = this.summary()?.todayAttendance?.workedMinutes;
    if (mins === null || mins === undefined || mins < 0) {
      return '0h 0m';
    }
    const hours = Math.floor(mins / 60);
    const rem = mins % 60;
    return `${hours}h ${rem}m`;
  });

  protected readonly primaryMapLink = computed<string | null>(() => {
    const url = this.summary()?.primarySite?.googleMapsUrl?.trim();
    if (!url) {
      return null;
    }
    return url.startsWith('https://') || url.startsWith('http://') ? url : null;
  });

  protected readonly attendancePercent = computed<number>(() => {
    const mgmt = this.summary()?.managementOverview;
    if (!mgmt || mgmt.todayAssignedUsersCount <= 0) {
      return 0;
    }
    return Math.min(
      100,
      Math.round(
        (mgmt.todayPresentUsersCount / mgmt.todayAssignedUsersCount) * 100,
      ),
    );
  });

  protected readonly attendanceDashArray = computed<string>(
    () => `${this.attendancePercent()}, 100`,
  );

  protected readonly managementSiteOptions = computed<DashboardSiteOption[]>(
    () =>
      (this.summary()?.managementOverview?.siteSummaries ?? []).map((s) => ({
        siteId: s.siteId,
        siteName: s.siteName,
      })),
  );

  protected openScheduleDialog(
    defaultSiteId?: number | null,
    siteName?: string | null,
  ): void {
    const current = this.summary();
    const sites = current?.isManagementView
      ? this.managementSiteOptions()
      : current?.primarySite
        ? [
            {
              siteId: current.primarySite.siteId,
              siteName: current.primarySite.siteName,
            },
          ]
        : [];

    const ref = this.dialog.open(AddWorkScheduleDialogComponent, {
      width: '560px',
      maxWidth: '95vw',
      data: {
        defaultSiteId: defaultSiteId ?? current?.primarySite?.siteId ?? null,
        siteName: siteName ?? current?.primarySite?.siteName ?? null,
        sites: current?.isManagementView ? sites : [],
      } satisfies AddWorkScheduleDialogData,
    });

    ref.afterClosed().subscribe((saved) => {
      if (saved) {
        this.summaryResource.reload();
      }
    });
  }
}
