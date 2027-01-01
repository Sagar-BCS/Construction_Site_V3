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
  LucideHardHat,
  LucideSearch,
  LucideX,
} from '@lucide/angular';
import { extractProblemMessage } from '../../../core/http/error.interceptor';
import { NotificationService } from '../../../core/http/notification.service';
import { StatusBadgeComponent } from '../../../shared/ui/status-badge/status-badge.component';
import { SiteWorkerSummaryResponse } from '../site.model';
import { SiteService } from '../site.service';

export interface SiteWorkerAssignmentDialogData {
  siteId: number;
  siteName: string;
}

@Component({
  selector: 'app-site-worker-assignment-dialog',
  imports: [
    MatDialogModule,
    MatProgressSpinnerModule,
    StatusBadgeComponent,
    LucideHardHat,
    LucideSearch,
    LucideArrowRight,
    LucideArrowLeft,
    LucideCircleExclamationPoint,
    LucideX,
  ],
  templateUrl: './site-worker-assignment-dialog.component.html',
  styleUrl: './site-worker-assignment-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteWorkerAssignmentDialogComponent {
  private readonly siteService = inject(SiteService);
  private readonly notifications = inject(NotificationService);
  private readonly dialogRef = inject(
    MatDialogRef<SiteWorkerAssignmentDialogComponent>,
  );
  readonly data = inject<SiteWorkerAssignmentDialogData>(MAT_DIALOG_DATA);

  protected readonly isLoading = signal(true);
  protected readonly isSaving = signal(false);
  protected readonly apiError = signal('');
  protected readonly mobilePanel = signal<'available' | 'assigned'>('available');

  protected readonly availableWorkers = signal<SiteWorkerSummaryResponse[]>([]);
  protected readonly assignedWorkers = signal<SiteWorkerSummaryResponse[]>([]);

  protected readonly availableSearch = signal('');
  protected readonly assignedSearch = signal('');

  protected readonly selectedAvailable = signal<Set<number>>(new Set());
  protected readonly selectedAssigned = signal<Set<number>>(new Set());

  protected readonly filteredAvailable = computed(() => {
    const term = this.availableSearch().trim().toLowerCase();
    const list = this.availableWorkers();
    if (!term) {
      return list;
    }
    return list.filter(
      (w) =>
        w.fullName.toLowerCase().includes(term) ||
        w.category.toLowerCase().includes(term) ||
        (w.subcategoryName ?? '').toLowerCase().includes(term),
    );
  });

  protected readonly filteredAssigned = computed(() => {
    const term = this.assignedSearch().trim().toLowerCase();
    const list = this.assignedWorkers();
    if (!term) {
      return list;
    }
    return list.filter(
      (w) =>
        w.fullName.toLowerCase().includes(term) ||
        w.category.toLowerCase().includes(term) ||
        (w.subcategoryName ?? '').toLowerCase().includes(term),
    );
  });

  constructor() {
    void this.loadAssignments();
  }

  protected async loadAssignments(): Promise<void> {
    this.isLoading.set(true);
    this.apiError.set('');
    try {
      const res = await this.siteService.getSiteWorkers(this.data.siteId);
      this.availableWorkers.set(res.availableWorkers ?? []);
      this.assignedWorkers.set(res.assignedWorkers ?? []);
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

  protected toggleAvailable(id: number): void {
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

  protected toggleAssigned(id: number): void {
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
    const toMove = this.availableWorkers().filter((w) =>
      selected.has(w.workerId),
    );
    this.moveToAssigned(toMove);
  }

  protected assignSingle(worker: SiteWorkerSummaryResponse): void {
    this.moveToAssigned([worker]);
  }

  protected unassignSelected(): void {
    const selected = this.selectedAssigned();
    if (selected.size === 0) {
      return;
    }
    const toMove = this.assignedWorkers().filter((w) =>
      selected.has(w.workerId),
    );
    this.moveToAvailable(toMove);
  }

  protected unassignSingle(worker: SiteWorkerSummaryResponse): void {
    this.moveToAvailable([worker]);
  }

  protected async onSave(): Promise<void> {
    if (this.isSaving() || this.isLoading()) {
      return;
    }

    this.isSaving.set(true);
    this.apiError.set('');
    try {
      const workerIds = this.assignedWorkers().map((w) => w.workerId);
      const updated = await this.siteService.updateSiteWorkers(
        this.data.siteId,
        workerIds,
      );
      this.notifications.success('Site worker assignments updated.');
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

  private moveToAssigned(toMove: SiteWorkerSummaryResponse[]): void {
    if (toMove.length === 0) {
      return;
    }
    const moveIds = new Set(toMove.map((w) => w.workerId));
    this.assignedWorkers.update((curr) =>
      [...curr, ...toMove].sort((a, b) => a.fullName.localeCompare(b.fullName)),
    );
    this.availableWorkers.update((curr) =>
      curr.filter((w) => !moveIds.has(w.workerId)),
    );
    this.selectedAvailable.update((prev) => {
      const next = new Set(prev);
      moveIds.forEach((id) => next.delete(id));
      return next;
    });
    this.apiError.set('');
  }

  private moveToAvailable(toMove: SiteWorkerSummaryResponse[]): void {
    if (toMove.length === 0) {
      return;
    }
    const moveIds = new Set(toMove.map((w) => w.workerId));
    this.availableWorkers.update((curr) =>
      [...curr, ...toMove].sort((a, b) => a.fullName.localeCompare(b.fullName)),
    );
    this.assignedWorkers.update((curr) =>
      curr.filter((w) => !moveIds.has(w.workerId)),
    );
    this.selectedAssigned.update((prev) => {
      const next = new Set(prev);
      moveIds.forEach((id) => next.delete(id));
      return next;
    });
    this.apiError.set('');
  }
}
