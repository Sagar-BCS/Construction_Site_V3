import { Listbox, Option } from '@angular/aria/listbox';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import {
  LucideCommand,
  LucideCornerDownLeft,
  LucideLogOut,
  LucideMoon,
  LucideSearch,
  LucideSlidersHorizontal,
  LucideSun,
  LucideX,
} from '@lucide/angular';
import { AuthService } from '../../core/auth/auth.service';
import { MenuService } from '../../core/config/menu.service';
import { PreferencesService } from '../../core/config/preferences.service';
import { NavIconKey } from '../../core/models/menu.model';
import { NavIconComponent } from '../nav-icon/nav-icon.component';

interface PaletteAction {
  id: string;
  title: string;
  subtitle: string;
  category: 'Navigation' | 'Preferences' | 'Session';
  iconKey?: NavIconKey;
  actionType: 'route' | 'theme' | 'density-compact' | 'density-normal' | 'density-spacious' | 'logout';
  route?: string;
}

@Component({
  selector: 'app-command-palette',
  imports: [
    Listbox,
    Option,
    NavIconComponent,
    LucideSearch,
    LucideCommand,
    LucideX,
    LucideSun,
    LucideMoon,
    LucideSlidersHorizontal,
    LucideLogOut,
    LucideCornerDownLeft,
  ],
  templateUrl: './command-palette.component.html',
  styleUrl: './command-palette.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class CommandPaletteComponent {
  private readonly menuService = inject(MenuService);
  private readonly preferences = inject(PreferencesService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly open = input.required<boolean>();
  readonly closePalette = output<void>();

  private readonly searchInput =
    viewChild<ElementRef<HTMLInputElement>>('searchInput');

  protected readonly query = signal('');
  protected readonly selectedIds = signal<string[]>([]);

  private readonly allActions = computed<PaletteAction[]>(() => {
    const navActions: PaletteAction[] = this.menuService.flatItems().map((item) => ({
      id: `nav-${item.id}`,
      title: item.title,
      subtitle: item.groupName ? `${item.groupName} · ${item.route}` : item.route,
      category: 'Navigation',
      iconKey: this.menuService.resolveIcon(item.icon, item.route),
      actionType: 'route',
      route: item.route,
    }));

    const hasDashboard = navActions.some((a) => a.route === '/dashboard');
    if (!hasDashboard) {
      navActions.unshift({
        id: 'nav-dashboard-fallback',
        title: 'Dashboard',
        subtitle: 'Daily Ops · /dashboard',
        category: 'Navigation',
        iconKey: 'layout-dashboard',
        actionType: 'route',
        route: '/dashboard',
      });
    }

    const hasSettings = navActions.some((a) => a.route === '/settings');
    if (!hasSettings) {
      navActions.push({
        id: 'nav-settings-fallback',
        title: 'Settings',
        subtitle: 'Profile, Preferences & Security · /settings',
        category: 'Navigation',
        iconKey: 'settings',
        actionType: 'route',
        route: '/settings',
      });
    }

    if (
      ['SuperAdmin', 'Admin', 'Manager'].includes(this.authService.userRole()) &&
      !navActions.some((a) => a.route === '/sites')
    ) {
      navActions.push({
        id: 'nav-sites-fallback',
        title: 'Sites',
        subtitle: 'Management · /sites',
        category: 'Navigation',
        iconKey: 'building-2',
        actionType: 'route',
        route: '/sites',
      });
    }

    const themeLabel =
      this.preferences.theme() === 'dark'
        ? 'Switch to Light theme'
        : 'Switch to Dark theme';

    const prefActions: PaletteAction[] = [
      {
        id: 'pref-theme',
        title: themeLabel,
        subtitle: 'Appearance',
        category: 'Preferences',
        actionType: 'theme',
      },
      {
        id: 'pref-density-compact',
        title: 'Density: Compact',
        subtitle: 'High-density desktop tables',
        category: 'Preferences',
        actionType: 'density-compact',
      },
      {
        id: 'pref-density-normal',
        title: 'Density: Normal',
        subtitle: 'Balanced default spacing',
        category: 'Preferences',
        actionType: 'density-normal',
      },
      {
        id: 'pref-density-spacious',
        title: 'Density: Spacious',
        subtitle: 'Comfortable field touch spacing',
        category: 'Preferences',
        actionType: 'density-spacious',
      },
      {
        id: 'session-logout',
        title: 'Sign out',
        subtitle: 'End current session',
        category: 'Session',
        actionType: 'logout',
      },
    ];

    return [...navActions, ...prefActions];
  });

  protected readonly filteredActions = computed<PaletteAction[]>(() => {
    const q = this.query().trim().toLowerCase();
    const actions = this.allActions();
    if (!q) {
      return actions;
    }
    return actions.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q),
    );
  });

  constructor() {
    effect(() => {
      if (this.open()) {
        this.query.set('');
        this.selectedIds.set([]);
        queueMicrotask(() => {
          this.searchInput()?.nativeElement.focus();
        });
      }
    });
  }

  protected onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.query.set(target.value);
  }

  protected onSearchEnter(event: Event): void {
    event.preventDefault();
    const actions = this.filteredActions();
    if (actions.length === 0) {
      return;
    }
    const selectedId = this.selectedIds()[0];
    const target =
      (selectedId ? actions.find((a) => a.id === selectedId) : undefined) ??
      actions[0];
    this.execute(target);
  }

  protected execute(action: PaletteAction): void {
    this.closePalette.emit();

    switch (action.actionType) {
      case 'route':
        if (action.route) {
          void this.router.navigateByUrl(action.route);
        }
        break;
      case 'theme':
        this.preferences.toggleTheme();
        break;
      case 'density-compact':
        this.preferences.setDensity('compact');
        break;
      case 'density-normal':
        this.preferences.setDensity('normal');
        break;
      case 'density-spacious':
        this.preferences.setDensity('spacious');
        break;
      case 'logout':
        this.authService.logout(true);
        break;
    }
  }

  protected onEscape(): void {
    if (this.open()) {
      this.closePalette.emit();
    }
  }
}
