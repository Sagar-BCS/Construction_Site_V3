import { HttpContext, httpResource, HttpResourceRef } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../core/http/api.service';
import { SKIP_ERROR_TOAST } from '../../core/http/http-context.tokens';
import {
  CreateWorkScheduleRequest,
  DashboardSummaryResponse,
  SchedulePresetResponse,
  UpsertSchedulePresetRequest,
  WorkScheduleItemResponse,
} from './dashboard.model';

@Service()
export class DashboardService {
  private readonly api = inject(ApiService);

  createSummaryResource(): HttpResourceRef<DashboardSummaryResponse | undefined> {
    return httpResource<DashboardSummaryResponse>(() =>
      this.api.buildUrl('/api/v2/dashboard/summary'),
    );
  }

  getSchedule(
    siteId?: number | null,
    days = 3,
  ): Promise<WorkScheduleItemResponse[]> {
    const params = new URLSearchParams({ days: String(days) });
    if (siteId && siteId > 0) {
      params.set('siteId', String(siteId));
    }
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.get<WorkScheduleItemResponse[]>(
        `/api/v2/dashboard/schedule?${params.toString()}`,
        { context },
      ),
    );
  }

  createSchedule(
    payload: CreateWorkScheduleRequest,
  ): Promise<WorkScheduleItemResponse> {
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.post<WorkScheduleItemResponse, CreateWorkScheduleRequest>(
        '/api/v2/dashboard/schedule',
        payload,
        { context },
      ),
    );
  }

  getSchedulePresets(
    siteId?: number | null,
  ): Promise<SchedulePresetResponse[]> {
    const query =
      siteId && siteId > 0 ? `?siteId=${encodeURIComponent(String(siteId))}` : '';
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.get<SchedulePresetResponse[]>(
        `/api/v2/dashboard/schedule-presets${query}`,
        { context },
      ),
    );
  }

  createSchedulePreset(
    payload: UpsertSchedulePresetRequest,
  ): Promise<SchedulePresetResponse> {
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.post<SchedulePresetResponse, UpsertSchedulePresetRequest>(
        '/api/v2/dashboard/schedule-presets',
        payload,
        { context },
      ),
    );
  }

  updateSchedulePreset(
    presetId: number,
    payload: UpsertSchedulePresetRequest,
  ): Promise<SchedulePresetResponse> {
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.put<SchedulePresetResponse, UpsertSchedulePresetRequest>(
        `/api/v2/dashboard/schedule-presets/${presetId}`,
        payload,
        { context },
      ),
    );
  }

  deleteSchedulePreset(presetId: number): Promise<void> {
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.delete<void>(`/api/v2/dashboard/schedule-presets/${presetId}`, {
        context,
      }),
    );
  }

  resetSchedulePresets(
    siteId?: number | null,
  ): Promise<SchedulePresetResponse[]> {
    const query =
      siteId && siteId > 0 ? `?siteId=${encodeURIComponent(String(siteId))}` : '';
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.post<SchedulePresetResponse[], Record<string, never>>(
        `/api/v2/dashboard/schedule-presets/reset${query}`,
        {},
        { context },
      ),
    );
  }
}
