import { Toolbar, ToolbarWidget, ToolbarWidgetGroup } from '@angular/aria/toolbar';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideCommand,
  LucideLogOut,
  LucideMenu,
  LucideMoon,
  LucideSearch,
  LucideSettings,
  LucideSlidersHorizontal,
  LucideSun,
  LucideUser,
} from '@lucide/angular';
import { AuthService } from '../../core/auth/auth.service';
import { PreferencesService } from '../../core/config/preferences.service';
import { UiDensity } from '../../core/models/preferences.model';
import { BreadcrumbComponent } from '../breadcrumb/breadcrumb.component';

interface DensityOption {
  value: UiDensity;
  label: string;
}

const DENSITY_OPTIONS: readonly DensityOption[] = [
  { value: 'compact', label: 'Compact' },
  { value: 'normal', label: 'Normal' },
  { value: 'spacious', label: 'Spacious' },
];

@Component({
  selector: 'app-header',
  imports: [
    RouterLink,
    BreadcrumbComponent,
    Toolbar,
    ToolbarWidget,
    ToolbarWidgetGroup,
    LucideMenu,
    LucideSearch,
    LucideCommand,
    LucideSun,
    LucideMoon,
    LucideUser,
    LucideSettings,
    LucideLogOut,
    LucideSlidersHorizontal,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'closeAccountMenu()',
  },
})
export class HeaderComponent {
  protected readonly authService = inject(AuthService);
  protected readonly preferences = inject(PreferencesService);
  private readonly hostRef = inject(ElementRef<HTMLElement>);

  readonly toggleMobileSidebar = output<void>();
  readonly openCommandPalette = output<void>();

  protected readonly densityOptions = DENSITY_OPTIONS;
  protected readonly accountMenuOpen = signal(false);

  protected readonly displayName = computed(() => {
    const user = this.authService.currentUser();
    return user?.fullName?.trim() || user?.email?.trim() || 'User';
  });

  protected readonly displayRole = computed(
    () => this.authService.userRole() || 'Member',
  );

  protected setDensity(density: UiDensity): void {
    this.preferences.setDensity(density);
  }

  protected toggleAccountMenu(): void {
    this.accountMenuOpen.update((open) => !open);
  }

  protected closeAccountMenu(): void {
    this.accountMenuOpen.set(false);
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (
      this.accountMenuOpen() &&
      !this.hostRef.nativeElement.contains(event.target as Node)
    ) {
      this.accountMenuOpen.set(false);
    }
  }

  protected signOut(): void {
    this.accountMenuOpen.set(false);
    this.authService.logout(true);
  }
}
