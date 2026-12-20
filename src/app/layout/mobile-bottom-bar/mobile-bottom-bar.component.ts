import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideMenu } from '@lucide/angular';
import { MenuService } from '../../core/config/menu.service';
import { MenuItemResponse } from '../../core/models/menu.model';
import { NavIconComponent } from '../nav-icon/nav-icon.component';

const PRIORITY_ROUTES = [
  '/dashboard',
  '/attendance',
  '/machinery',
  '/expenses',
  '/stocks',
];

@Component({
  selector: 'app-mobile-bottom-bar',
  imports: [RouterLink, RouterLinkActive, NavIconComponent, LucideMenu],
  templateUrl: './mobile-bottom-bar.component.html',
  styleUrl: './mobile-bottom-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileBottomBarComponent {
  protected readonly menuService = inject(MenuService);
  readonly openMenuDrawer = output<void>();

  protected readonly quickItems = computed<MenuItemResponse[]>(() => {
    const items = this.menuService.flatItems();
    if (items.length === 0) {
      return [
        {
          id: 0,
          title: 'Dashboard',
          route: '/dashboard',
          icon: 'layout-dashboard',
          displayOrder: 1,
          groupName: 'Daily Ops',
        },
      ];
    }

    const prioritized: MenuItemResponse[] = [];
    for (const route of PRIORITY_ROUTES) {
      const match = items.find((i) => i.route === route);
      if (match) {
        prioritized.push(match);
      }
      if (prioritized.length === 4) {
        return prioritized;
      }
    }

    for (const item of items) {
      if (!prioritized.some((p) => p.id === item.id)) {
        prioritized.push(item);
      }
      if (prioritized.length === 4) {
        break;
      }
    }

    return prioritized;
  });
}
