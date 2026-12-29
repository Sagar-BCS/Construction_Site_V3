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
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  LucideBuilding,
  LucideCircleExclamationPoint,
  LucideMapPin,
  LucideX,
} from '@lucide/angular';
import { extractProblemMessage } from '../../../core/http/error.interceptor';
import { NotificationService } from '../../../core/http/notification.service';
import { SiteAssignedUserResponse, SiteDetailResponse } from '../site.model';
import { SiteService } from '../site.service';

export interface SiteFormDialogData {
  siteId?: number;
}

interface SiteFormModel {
  siteName: string;
  location: string;
  googleMapsUrl: string;
  latitude: string;
  longitude: string;
  supervisorId: string;
  description: string;
}

@Component({
  selector: 'app-site-form-dialog',
  imports: [
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    FormField,
    LucideBuilding,
    LucideMapPin,
    LucideCircleExclamationPoint,
    LucideX,
  ],
  templateUrl: './site-form-dialog.component.html',
  styleUrl: './site-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFormDialogComponent {
  private readonly siteService = inject(SiteService);
  private readonly notifications = inject(NotificationService);
  private readonly dialogRef = inject(MatDialogRef<SiteFormDialogComponent>);
  readonly data = inject<SiteFormDialogData | null>(MAT_DIALOG_DATA, {
    optional: true,
  });

  readonly isEditMode = Boolean(this.data?.siteId && this.data.siteId > 0);

  protected readonly isLoading = signal(false);
  protected readonly isSubmitting = signal(false);
  protected readonly apiError = signal('');
  protected readonly supervisors = signal<SiteAssignedUserResponse[]>([]);

  protected readonly formModel = signal<SiteFormModel>({
    siteName: '',
    location: '',
    googleMapsUrl: '',
    latitude: '',
    longitude: '',
    supervisorId: '',
    description: '',
  });

  protected readonly siteForm = form(this.formModel, (s) => {
    required(s.siteName, { message: 'Site name is required' });
    minLength(s.siteName, 2, {
      message: 'Site name must be at least 2 characters',
    });
    maxLength(s.siteName, 200, {
      message: 'Site name cannot exceed 200 characters',
    });

    required(s.location, { message: 'Location is required' });
    minLength(s.location, 2, {
      message: 'Location must be at least 2 characters',
    });
    maxLength(s.location, 300, {
      message: 'Location cannot exceed 300 characters',
    });

    maxLength(s.googleMapsUrl, 1000, {
      message: 'Google Maps URL cannot exceed 1000 characters',
    });
    pattern(s.googleMapsUrl, /^https?:\/\/.+/i, {
      message: 'Enter a valid http:// or https:// URL',
      when: ({ value }) => value().trim().length > 0,
    });

    validate(s.latitude, ({ value }) => {
      const raw = value().trim();
      if (!raw) {
        return undefined;
      }
      const num = Number(raw);
      if (Number.isNaN(num) || num < -90 || num > 90) {
        return {
          kind: 'latitudeRange',
          message: 'Latitude must be between -90 and 90',
        };
      }
      return undefined;
    });

    validate(s.longitude, ({ value }) => {
      const raw = value().trim();
      if (!raw) {
        return undefined;
      }
      const num = Number(raw);
      if (Number.isNaN(num) || num < -180 || num > 180) {
        return {
          kind: 'longitudeRange',
          message: 'Longitude must be between -180 and 180',
        };
      }
      return undefined;
    });

    maxLength(s.description, 1000, {
      message: 'Description cannot exceed 1000 characters',
    });
  });

  protected readonly dialogTitle = computed(() =>
    this.isEditMode ? 'Edit construction site' : 'Add construction site',
  );

  constructor() {
    if (this.data?.siteId && this.data.siteId > 0) {
      void this.loadForEdit(this.data.siteId);
    }
  }

  protected onCancel(): void {
    this.dialogRef.close(null);
  }

  protected onSubmit(): void {
    if (this.isSubmitting() || this.isLoading()) {
      return;
    }

    this.apiError.set('');

    void submit(this.siteForm, async () => {
      this.isSubmitting.set(true);
      try {
        const raw = this.formModel();
        const payload = {
          siteName: raw.siteName.trim(),
          location: raw.location.trim(),
          googleMapsUrl: raw.googleMapsUrl.trim() || null,
          latitude: raw.latitude.trim() ? Number(raw.latitude.trim()) : null,
          longitude: raw.longitude.trim() ? Number(raw.longitude.trim()) : null,
          supervisorId: raw.supervisorId.trim() || null,
          description: raw.description.trim() || null,
        };

        let saved: SiteDetailResponse;
        if (this.isEditMode && this.data?.siteId) {
          saved = await this.siteService.updateSite(this.data.siteId, payload);
          this.notifications.success('Site updated successfully.');
        } else {
          saved = await this.siteService.createSite(payload);
          this.notifications.success('Site created successfully.');
        }

        this.dialogRef.close(saved);
      } catch (err: unknown) {
        this.apiError.set(extractProblemMessage(err));
      } finally {
        this.isSubmitting.set(false);
      }
    });
  }

  private async loadForEdit(siteId: number): Promise<void> {
    this.isLoading.set(true);
    this.apiError.set('');
    try {
      const [site, usersResult] = await Promise.all([
        this.siteService.getSiteById(siteId),
        this.siteService.getSiteUsers(siteId).catch(() => null),
      ]);

      this.formModel.set({
        siteName: site.siteName ?? '',
        location: site.location ?? '',
        googleMapsUrl: site.googleMapsUrl ?? '',
        latitude: site.latitude !== null ? String(site.latitude) : '',
        longitude: site.longitude !== null ? String(site.longitude) : '',
        supervisorId: site.supervisorId ?? '',
        description: site.description ?? '',
      });

      const supervisorMap = new Map<string, SiteAssignedUserResponse>();
      if (usersResult) {
        for (const u of [
          ...usersResult.assignedUsers,
          ...usersResult.availableUsers,
        ]) {
          if (u.role === 'Supervisor') {
            supervisorMap.set(u.id, u);
          }
        }
      }

      if (site.supervisorId && !supervisorMap.has(site.supervisorId)) {
        supervisorMap.set(site.supervisorId, {
          id: site.supervisorId,
          fullName: site.supervisorName || site.supervisorId,
          email: '',
          role: 'Supervisor',
          currentSiteName: site.siteName,
          currentSiteNames: [site.siteName],
        });
      }

      this.supervisors.set(Array.from(supervisorMap.values()));
    } catch (err: unknown) {
      this.apiError.set(extractProblemMessage(err));
    } finally {
      this.isLoading.set(false);
    }
  }
}
