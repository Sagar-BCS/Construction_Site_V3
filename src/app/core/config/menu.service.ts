import { httpResource } from '@angular/common/http';
import { Service, computed, inject } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { ApiService } from '../http/api.service';
import {
  MenuGroupResponse,
  MenuItemResponse,
  NavIconKey,
} from '../models/menu.model';

const ICON_MAP: Record<string, NavIconKey> = {
  'layout-dashboard': 'layout-dashboard',
  dashboard: 'layout-dashboard',
  'calendar-check': 'calendar-check',
  attendance: 'calendar-check',
  'building-2': 'building-2',
  sites: 'building-2',
  users: 'users',
  'hard-hat': 'hard-hat',
  workers: 'hard-hat',
  briefcase: 'briefcase',
  contractors: 'briefcase',
  package: 'package',
  stocks: 'package',
  tractor: 'tractor',
  machinery: 'tractor',
  'bar-chart-3': 'bar-chart-3',
  reports: 'bar-chart-3',
  receipt: 'receipt',
  expenses: 'receipt',
  'file-text': 'file-text',
  'salary-slips': 'file-text',
  settings: 'settings',
};

const ROUTE_ICON_MAP: Record<string, NavIconKey> = {
  '/dashboard': 'layout-dashboard',
  '/attendance': 'calendar-check',
  '/sites': 'building-2',
  '/users': 'users',
  '/workers': 'hard-hat',
  '/contractors': 'briefcase',
  '/stocks': 'package',
  '/machinery': 'tractor',
  '/reports': 'bar-chart-3',
  '/expenses': 'receipt',
  '/salary-slips': 'file-text',
  '/settings': 'settings',
};

@Service()
export class MenuService {
  private readonly api = inject(ApiService);
  private readonly authService = inject(AuthService);

  private readonly menuResource = httpResource<MenuGroupResponse[]>(() => {
    if (!this.authService.isAuthenticated()) {
      return undefined;
    }
    return this.api.buildUrl('/api/v2/dashboard/menu');
  });

  readonly isLoading = this.menuResource.isLoading;
  readonly hasError = computed(() => Boolean(this.menuResource.error()));

  readonly groups = computed<MenuGroupResponse[]>(() => {
    if (!this.menuResource.hasValue()) {
      return [];
    }

    const rawGroups = this.menuResource.value() ?? [];
    return [...rawGroups]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((group) => ({
        ...group,
        items: [...(group.items ?? [])].sort(
          (a, b) => a.displayOrder - b.displayOrder,
        ),
      }))
      .filter((group) => group.items.length > 0);
  });

  readonly flatItems = computed<MenuItemResponse[]>(() =>
    this.groups().flatMap((group) => group.items),
  );

  reload(): void {
    this.menuResource.reload();
  }

  resolveIcon(icon?: string | null, route?: string | null): NavIconKey {
    const normalizedIcon = (icon ?? '').trim().toLowerCase();
    if (normalizedIcon && ICON_MAP[normalizedIcon]) {
      return ICON_MAP[normalizedIcon];
    }

    const normalizedRoute = (route ?? '').trim().toLowerCase();
    if (normalizedRoute && ROUTE_ICON_MAP[normalizedRoute]) {
      return ROUTE_ICON_MAP[normalizedRoute];
    }

    return 'compass';
  }
}
