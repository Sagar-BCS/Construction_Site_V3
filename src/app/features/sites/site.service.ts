import { HttpContext, httpResource, HttpResourceRef } from '@angular/common/http';
import { Service, Signal, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../core/http/api.service';
import { SKIP_ERROR_TOAST } from '../../core/http/http-context.tokens';
import { PagedResult } from '../../core/models/pagination.model';
import {
  CreateSiteRequest,
  SiteDetailResponse,
  SiteListItemResponse,
  SiteListQuery,
  SiteUserAssignmentsResponse,
  SiteWorkerAssignmentsResponse,
  UpdateSiteRequest,
  UpdateSiteStatusRequest,
  UpdateSiteUsersRequest,
  UpdateSiteWorkersRequest,
} from './site.model';

@Service()
export class SiteService {
  private readonly api = inject(ApiService);

  createSitesResource(
    query: Signal<SiteListQuery>,
  ): HttpResourceRef<PagedResult<SiteListItemResponse> | undefined> {
    return httpResource<PagedResult<SiteListItemResponse>>(() => {
      const q = query();
      const params = new URLSearchParams({
        page: String(q.page),
        pageSize: String(q.pageSize),
      });
      if (q.isActive !== null) {
        params.set('isActive', String(q.isActive));
      }
      const trimmedSearch = q.search.trim();
      if (trimmedSearch.length > 0) {
        params.set('search', trimmedSearch);
      }
      return this.api.buildUrl(`/api/v2/sites?${params.toString()}`);
    });
  }

  createSiteDetailResource(
    siteId: Signal<number | null>,
  ): HttpResourceRef<SiteDetailResponse | undefined> {
    return httpResource<SiteDetailResponse>(() => {
      const id = siteId();
      if (!id || !Number.isInteger(id) || id <= 0) {
        return undefined;
      }
      return this.api.buildUrl(`/api/v2/sites/${id}`);
    });
  }

  createSiteUsersResource(
    siteId: Signal<number | null>,
    enabled: Signal<boolean>,
  ): HttpResourceRef<SiteUserAssignmentsResponse | undefined> {
    return httpResource<SiteUserAssignmentsResponse>(() => {
      const id = siteId();
      if (!enabled() || !id || !Number.isInteger(id) || id <= 0) {
        return undefined;
      }
      return this.api.buildUrl(`/api/v2/sites/${id}/users`);
    });
  }

  createSiteWorkersResource(
    siteId: Signal<number | null>,
    enabled: Signal<boolean>,
  ): HttpResourceRef<SiteWorkerAssignmentsResponse | undefined> {
    return httpResource<SiteWorkerAssignmentsResponse>(() => {
      const id = siteId();
      if (!enabled() || !id || !Number.isInteger(id) || id <= 0) {
        return undefined;
      }
      return this.api.buildUrl(`/api/v2/sites/${id}/workers`);
    });
  }

  getSiteById(siteId: number): Promise<SiteDetailResponse> {
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.get<SiteDetailResponse>(`/api/v2/sites/${siteId}`, { context }),
    );
  }

  getSiteUsers(siteId: number): Promise<SiteUserAssignmentsResponse> {
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.get<SiteUserAssignmentsResponse>(
        `/api/v2/sites/${siteId}/users`,
        { context },
      ),
    );
  }

  updateSiteUsers(
    siteId: number,
    userIds: string[],
  ): Promise<SiteUserAssignmentsResponse> {
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.put<SiteUserAssignmentsResponse, UpdateSiteUsersRequest>(
        `/api/v2/sites/${siteId}/users`,
        { userIds },
        { context },
      ),
    );
  }

  getSiteWorkers(siteId: number): Promise<SiteWorkerAssignmentsResponse> {
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.get<SiteWorkerAssignmentsResponse>(
        `/api/v2/sites/${siteId}/workers`,
        { context },
      ),
    );
  }

  updateSiteWorkers(
    siteId: number,
    workerIds: number[],
  ): Promise<SiteWorkerAssignmentsResponse> {
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.put<SiteWorkerAssignmentsResponse, UpdateSiteWorkersRequest>(
        `/api/v2/sites/${siteId}/workers`,
        { workerIds },
        { context },
      ),
    );
  }

  createSite(payload: CreateSiteRequest): Promise<SiteDetailResponse> {
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.post<SiteDetailResponse, CreateSiteRequest>(
        '/api/v2/sites',
        payload,
        { context },
      ),
    );
  }

  updateSite(
    siteId: number,
    payload: UpdateSiteRequest,
  ): Promise<SiteDetailResponse> {
    const context = new HttpContext().set(SKIP_ERROR_TOAST, true);
    return firstValueFrom(
      this.api.put<SiteDetailResponse, UpdateSiteRequest>(
        `/api/v2/sites/${siteId}`,
        payload,
        { context },
      ),
    );
  }

  toggleSiteStatus(
    siteId: number,
    isActive?: boolean | null,
  ): Promise<SiteDetailResponse> {
    return firstValueFrom(
      this.api.patch<SiteDetailResponse, UpdateSiteStatusRequest>(
        `/api/v2/sites/${siteId}/status`,
        { isActive: isActive ?? null },
      ),
    );
  }
}
