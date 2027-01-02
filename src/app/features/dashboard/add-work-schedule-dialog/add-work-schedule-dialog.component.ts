import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  FormField,
  form,
  maxLength,
  minLength,
  pattern,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import { ErrorStateMatcher, provideNativeDateAdapter } from '@angular/material/core';
import {
  MatDatepickerInputEvent,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  LucideCalendar,
  LucideCircleExclamationPoint,
  LucideClock,
  LucidePencil,
  LucidePlus,
  LucideRotateCcw,
  LucideTrash,
  LucideX,
} from '@lucide/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { extractProblemMessage } from '../../../core/http/error.interceptor';
import { NotificationService } from '../../../core/http/notification.service';
import {
  DashboardSiteOption,
  SchedulePresetResponse,
} from '../dashboard.model';
import { DashboardService } from '../dashboard.service';

export interface AddWorkScheduleDialogData {
  defaultSiteId?: number | null;
  siteName?: string | null;
  defaultDate?: string | null;
  sites?: DashboardSiteOption[];
}

interface ScheduleFormModel {
  siteId: string;
  scheduleDate: string;
  startTime: string;
  endTime: string;
}

interface PresetFormModel {
  label: string;
  startTime: string;
  endTime: string;
}

function toLocalIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return null;
  }
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

@Component({
  selector: 'app-add-work-schedule-dialog',
  imports: [
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatProgressSpinnerModule,
    FormField,
    LucideCalendar,
    LucideClock,
    LucidePlus,
    LucidePencil,
    LucideTrash,
    LucideRotateCcw,
    LucideCircleExclamationPoint,
    LucideX,
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './add-work-schedule-dialog.component.html',
  styleUrl: './add-work-schedule-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddWorkScheduleDialogComponent {
  private readonly dashboardService = inject(DashboardService);
  private readonly authService = inject(AuthService);
  private readonly notifications = inject(NotificationService);
  private readonly dialogRef = inject(
    MatDialogRef<AddWorkScheduleDialogComponent>,
  );
  readonly data = inject<AddWorkScheduleDialogData | null>(MAT_DIALOG_DATA, {
    optional: true,
  });

  readonly sites = this.data?.sites ?? [];

  protected readonly isLoadingPresets = signal(true);
  protected readonly isSubmitting = signal(false);
  protected readonly isSavingPreset = signal(false);
  protected readonly apiError = signal('');

  protected readonly presets = signal<SchedulePresetResponse[]>([]);
  protected readonly presetEditorMode = signal<'closed' | 'add' | 'edit'>(
    'closed',
  );
  protected readonly editingPresetId = signal<number | null>(null);

  protected readonly scheduleModel = signal<ScheduleFormModel>({
    siteId: this.resolveInitialSiteId(),
    scheduleDate: this.data?.defaultDate ?? '',
    startTime: '08:00',
    endTime: '17:00',
  });

  protected readonly scheduleForm = form(this.scheduleModel, (s) => {
    required(s.siteId, {
      message: 'Please select a site',
      when: () => this.sites.length > 0,
    });
    required(s.scheduleDate, { message: 'Schedule date is required' });
    pattern(s.scheduleDate, /^\d{4}-\d{2}-\d{2}$/, {
      message: 'Pick a valid date',
      when: ({ value }) => value().trim().length > 0,
    });
    required(s.startTime, { message: 'Start time is required' });
    required(s.endTime, { message: 'End time is required' });
    validate(s.endTime, ({ value, valueOf }) => {
      const end = value();
      const start = valueOf(s.startTime);
      if (start && end && end <= start) {
        return {
          kind: 'timeOrder',
          message: 'End time must be later than start time',
        };
      }
      return undefined;
    });
  });

  protected readonly presetModel = signal<PresetFormModel>({
    label: '',
    startTime: '08:00',
    endTime: '17:00',
  });

  protected readonly presetForm = form(this.presetModel, (s) => {
    required(s.label, { message: 'Preset label is required' });
    minLength(s.label, 2, { message: 'Label must be at least 2 characters' });
    maxLength(s.label, 30, { message: 'Label cannot exceed 30 characters' });
    required(s.startTime, { message: 'Start time is required' });
    required(s.endTime, { message: 'End time is required' });
    validate(s.endTime, ({ value, valueOf }) => {
      const end = value();
      const start = valueOf(s.startTime);
      if (start && end && end <= start) {
        return {
          kind: 'timeOrder',
          message: 'End time must be later than start time',
        };
      }
      return undefined;
    });
  });

  protected readonly pickerDate = computed<Date | null>(() =>
    parseIsoDate(this.scheduleModel().scheduleDate),
  );

  protected readonly activePresetId = computed<number | null>(() => {
    const m = this.scheduleModel();
    const matched = this.presets().find(
      (p) =>
        p.startTime.slice(0, 5) === m.startTime.slice(0, 5) &&
        p.endTime.slice(0, 5) === m.endTime.slice(0, 5),
    );
    return matched ? matched.presetId : null;
  });

  protected readonly isGlobalAdmin = computed(() =>
    this.authService.hasAnyRole(['Admin', 'SuperAdmin']),
  );

  protected readonly scheduleDateErrorStateMatcher: ErrorStateMatcher = {
    isErrorState: () =>
      this.scheduleForm.scheduleDate().touched() &&
      this.scheduleForm.scheduleDate().invalid(),
  };

  constructor() {
    void this.loadPresets();
  }

  protected async loadPresets(): Promise<void> {
    this.isLoadingPresets.set(true);
    try {
      const siteId = this.selectedNumericSiteId();
      const rows = await this.dashboardService.getSchedulePresets(siteId);
      this.presets.set(rows ?? []);
    } catch (err: unknown) {
      this.apiError.set(extractProblemMessage(err));
    } finally {
      this.isLoadingPresets.set(false);
    }
  }

  protected onSiteChanged(): void {
    void this.loadPresets();
  }

  protected onDatePicked(event: MatDatepickerInputEvent<Date>): void {
    const date = event.value;
    const iso = date ? toLocalIsoDate(date) : '';
    this.scheduleModel.update((m) => ({ ...m, scheduleDate: iso }));
    this.scheduleForm.scheduleDate().markAsTouched();
  }

  protected pickToday(): void {
    const iso = toLocalIsoDate(new Date());
    this.scheduleModel.update((m) => ({ ...m, scheduleDate: iso }));
    this.scheduleForm.scheduleDate().markAsTouched();
  }

  protected applyPreset(preset: SchedulePresetResponse): void {
    this.scheduleModel.update((m) => ({
      ...m,
      startTime: preset.startTime.slice(0, 5),
      endTime: preset.endTime.slice(0, 5),
    }));
    this.apiError.set('');
  }

  protected openAddPreset(): void {
    const m = this.scheduleModel();
    this.editingPresetId.set(null);
    this.presetModel.set({
      label: '',
      startTime: m.startTime || '08:00',
      endTime: m.endTime || '17:00',
    });
    this.presetForm().reset();
    this.presetEditorMode.set('add');
    this.apiError.set('');
  }

  protected openEditPreset(preset: SchedulePresetResponse): void {
    this.editingPresetId.set(preset.presetId);
    this.presetModel.set({
      label: preset.label,
      startTime: preset.startTime.slice(0, 5),
      endTime: preset.endTime.slice(0, 5),
    });
    this.presetEditorMode.set('edit');
    this.apiError.set('');
  }

  protected closePresetEditor(): void {
    this.presetEditorMode.set('closed');
    this.editingPresetId.set(null);
  }

  protected canEditPreset(preset: SchedulePresetResponse): boolean {
    return !preset.isDefault || this.isGlobalAdmin();
  }

  protected onSavePreset(): void {
    if (this.isSavingPreset()) {
      return;
    }
    this.apiError.set('');

    void submit(this.presetForm, async () => {
      this.isSavingPreset.set(true);
      try {
        const raw = this.presetModel();
        const payload = {
          label: raw.label.trim(),
          startTime: raw.startTime,
          endTime: raw.endTime,
          siteId: this.selectedNumericSiteId(),
        };

        if (this.presetEditorMode() === 'edit' && this.editingPresetId()) {
          const updated = await this.dashboardService.updateSchedulePreset(
            this.editingPresetId()!,
            payload,
          );
          this.presets.update((list) =>
            list.map((p) => (p.presetId === updated.presetId ? updated : p)),
          );
          this.applyPreset(updated);
          this.notifications.success(`Preset "${updated.label}" updated.`);
        } else {
          const created =
            await this.dashboardService.createSchedulePreset(payload);
          this.presets.update((list) => [...list, created]);
          this.applyPreset(created);
          this.notifications.success(`Preset "${created.label}" added.`);
        }

        this.closePresetEditor();
      } catch (err: unknown) {
        this.apiError.set(extractProblemMessage(err));
      } finally {
        this.isSavingPreset.set(false);
      }
    });
  }

  protected async onDeletePreset(preset: SchedulePresetResponse): Promise<void> {
    if (this.isSavingPreset()) {
      return;
    }
    this.isSavingPreset.set(true);
    this.apiError.set('');
    try {
      await this.dashboardService.deleteSchedulePreset(preset.presetId);
      this.presets.update((list) =>
        list.filter((p) => p.presetId !== preset.presetId),
      );
      this.notifications.success(`Preset "${preset.label}" removed.`);
    } catch (err: unknown) {
      this.apiError.set(extractProblemMessage(err));
    } finally {
      this.isSavingPreset.set(false);
    }
  }

  protected async onResetPresets(): Promise<void> {
    if (this.isSavingPreset()) {
      return;
    }
    this.isSavingPreset.set(true);
    this.apiError.set('');
    try {
      const defaults = await this.dashboardService.resetSchedulePresets(
        this.selectedNumericSiteId(),
      );
      this.presets.set(defaults ?? []);
      this.closePresetEditor();
      this.notifications.success('Shift presets reset to defaults.');
    } catch (err: unknown) {
      this.apiError.set(extractProblemMessage(err));
    } finally {
      this.isSavingPreset.set(false);
    }
  }

  protected onSubmit(): void {
    if (this.isSubmitting()) {
      return;
    }

    this.apiError.set('');

    void submit(this.scheduleForm, async () => {
      this.isSubmitting.set(true);
      try {
        const raw = this.scheduleModel();
        const saved = await this.dashboardService.createSchedule({
          siteId: this.selectedNumericSiteId(),
          scheduleDate: raw.scheduleDate,
          startTime: raw.startTime,
          endTime: raw.endTime,
        });
        this.notifications.success('Work schedule saved.');
        this.dialogRef.close(saved);
      } catch (err: unknown) {
        this.apiError.set(extractProblemMessage(err));
      } finally {
        this.isSubmitting.set(false);
      }
    });
  }

  protected onCancel(): void {
    this.dialogRef.close(null);
  }

  private resolveInitialSiteId(): string {
    if (this.data?.defaultSiteId && this.data.defaultSiteId > 0) {
      return String(this.data.defaultSiteId);
    }
    const first = this.data?.sites?.[0];
    return first ? String(first.siteId) : '';
  }

  private selectedNumericSiteId(): number | null {
    const raw = this.scheduleModel().siteId;
    if (!raw) {
      return this.data?.defaultSiteId ?? null;
    }
    const parsed = Number(raw);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  }
}
