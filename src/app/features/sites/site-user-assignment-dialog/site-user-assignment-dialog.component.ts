import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  LucideArrowLeft,
  LucideArrowRight,
  LucideCircleExclamationPoint,
  LucideSearch,
  LucideUsers,
  LucideX,
} from '@lucide/angular';
import { extractProblemMessage } from '../../../core/http/error.interceptor';
import { NotificationService } from '../../../core/http/notification.service';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge.component';
import { SiteAssignedUserResponse } from '../site.model';
import { SiteService } from '../site.service';

export interface SiteUserAssignmentDialogData {
  siteId: number;
  siteName: string;
}

@Component({
  selector: 'app-site-user-assignment-dialog',
  imports: [
    MatDialogModule,
    MatProgressSpinnerModule,
    StatusBadgeComponent,
    LucideUsers,
    LucideSearch,
    LucideArrowRight,
    LucideArrowLeft,
    LucideCircleExclamationPoint,
    LucideX,
  ],
  templateUrl: './site-user-assignment-dialog.component.html',
  styleUrl: './site-user-assignment-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteUserAssignmentDialogComponent {
  private readonly siteService = inject(SiteService);
  private readonly notifications = inject(NotificationService);
  private readonly dialogRef = inject(
    MatDialogRef<SiteUserAssignmentDialogComponent>,
  );
  readonly data = inject<SiteUserAssignmentDialogData>(MAT_DIALOG_DATA);

  protected readonly isLoading = signal(true);
  protected readonly isSaving = signal(false);
  protected readonly apiError = signal('');
  protected readonly mobilePanel = signal<'available' | 'assigned'>('available');

  protected readonly availableUsers = signal<SiteAssignedUserResponse[]>([]);
  protected readonly assignedUsers = signal<SiteAssignedUserResponse[]>([]);

  protected readonly availableSearch = signal('');
  protected readonly assignedSearch = signal('');

  protected readonly selectedAvailable = signal<Set<string>>(new Set());
  protected readonly selectedAssigned = signal<Set<string>>(new Set());

  protected readonly filteredAvailable = computed(() => {
    const term = this.availableSearch().trim().toLowerCase();
    const list = this.availableUsers();
    if (!term) {
      return list;
    }
    return list.filter(
      (u) =>
        u.fullName.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        u.role.toLowerCase().includes(term),
    );
  });

  protected readonly filteredAssigned = computed(() => {
    const term = this.assignedSearch().trim().toLowerCase();
    const list = this.assignedUsers();
    if (!term) {
      return list;
    }
    return list.filter(
      (u) =>
        u.fullName.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        u.role.toLowerCase().includes(term),
    );
  });

  protected readonly supervisorCount = computed(
    () =>
      this.assignedUsers().filter(
        (u) => u.role.toLowerCase() === 'supervisor',
      ).length,
  );

  protected readonly managerCount = computed(
    () =>
      this.assignedUsers().filter((u) => u.role.toLowerCase() === 'manager')
        .length,
  );

  constructor() {
    void this.loadAssignments();
  }

  protected async loadAssignments(): Promise<void> {
    this.isLoading.set(true);
    this.apiError.set('');
    try {
      const res = await this.siteService.getSiteUsers(this.data.siteId);
      this.availableUsers.set(res.availableUsers ?? []);
      this.assignedUsers.set(res.assignedUsers ?? []);
      this.selectedAvailable.set(new Set());
      this.selectedAssigned.set(new Set());
    } catch (err: unknown) {
      this.apiError.set(extractProblemMessage(err));
    } finally {
      this.isLoading.set(false);
    }
  }

  protected onAvailableSearch(event: Event): void {
    this.availableSearch.set((event.target as HTMLInputElement).value);
  }

  protected onAssignedSearch(event: Event): void {
    this.assignedSearch.set((event.target as HTMLInputElement).value);
  }

  protected toggleAvailable(id: string): void {
    this.selectedAvailable.update((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  protected toggleAssigned(id: string): void {
    this.selectedAssigned.update((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  protected assignSelected(): void {
    const selected = this.selectedAvailable();
    if (selected.size === 0) {
      return;
    }

    const toMove = this.availableUsers().filter((u) => selected.has(u.id));
    this.moveToAssigned(toMove);
  }

  protected assignSingle(user: SiteAssignedUserResponse): void {
    this.moveToAssigned([user]);
  }

  protected unassignSelected(): void {
    const selected = this.selectedAssigned();
    if (selected.size === 0) {
      return;
    }

    const toMove = this.assignedUsers().filter((u) => selected.has(u.id));
    this.moveToAvailable(toMove);
  }

  protected unassignSingle(user: SiteAssignedUserResponse): void {
    this.moveToAvailable([user]);
  }

  protected async onSave(): Promise<void> {
    if (this.isSaving() || this.isLoading()) {
      return;
    }

    if (this.supervisorCount() > 1) {
      this.apiError.set('A site can only have one Supervisor.');
      return;
    }

    if (this.managerCount() > 1) {
      this.apiError.set('A site can only have one Manager.');
      return;
    }

    this.isSaving.set(true);
    this.apiError.set('');
    try {
      const userIds = this.assignedUsers().map((u) => u.id);
      const updated = await this.siteService.updateSiteUsers(
        this.data.siteId,
        userIds,
      );
      this.notifications.success('Site user assignments updated.');
      this.dialogRef.close(updated);
    } catch (err: unknown) {
      this.apiError.set(extractProblemMessage(err));
    } finally {
      this.isSaving.set(false);
    }
  }

  protected onCancel(): void {
    this.dialogRef.close(null);
  }

  private moveToAssigned(toMove: SiteAssignedUserResponse[]): void {
    if (toMove.length === 0) {
      return;
    }

    const incomingSupervisors = toMove.filter(
      (u) => u.role.toLowerCase() === 'supervisor',
    ).length;
    if (this.supervisorCount() + incomingSupervisors > 1) {
      this.apiError.set(
        'A site can have at most 1 Supervisor. Remove the current Supervisor before assigning another.',
      );
      return;
    }

    const incomingManagers = toMove.filter(
      (u) => u.role.toLowerCase() === 'manager',
    ).length;
    if (this.managerCount() + incomingManagers > 1) {
      this.apiError.set(
        'A site can have at most 1 Manager. Remove the current Manager before assigning another.',
      );
      return;
    }

    const moveIds = new Set(toMove.map((u) => u.id));
    this.assignedUsers.update((curr) =>
      [...curr, ...toMove].sort((a, b) => a.fullName.localeCompare(b.fullName)),
    );
    this.availableUsers.update((curr) =>
      curr.filter((u) => !moveIds.has(u.id)),
    );
    this.selectedAvailable.update((prev) => {
      const next = new Set(prev);
      moveIds.forEach((id) => next.delete(id));
      return next;
    });
    this.apiError.set('');
  }

  private moveToAvailable(toMove: SiteAssignedUserResponse[]): void {
    if (toMove.length === 0) {
      return;
    }

    const moveIds = new Set(toMove.map((u) => u.id));
    this.availableUsers.update((curr) =>
      [...curr, ...toMove].sort((a, b) => a.fullName.localeCompare(b.fullName)),
    );
    this.assignedUsers.update((curr) => curr.filter((u) => !moveIds.has(u.id)));
    this.selectedAssigned.update((prev) => {
      const next = new Set(prev);
      moveIds.forEach((id) => next.delete(id));
      return next;
    });
    this.apiError.set('');
  }
}
