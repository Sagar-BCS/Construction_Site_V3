import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideHardHat,
  LucidePanelLeftClose,
  LucidePanelLeftOpen,
  LucideUser,
  LucideX,
} from '@lucide/angular';
import { AuthService } from '../../core/auth/auth.service';
import { MenuService } from '../../core/config/menu.service';
import { NavIconComponent } from '../nav-icon/nav-icon.component';

@Component({
  selector: 'app-sidebar',
  imports: [
    RouterLink,
    RouterLinkActive,
    NavIconComponent,
    LucideHardHat,
    LucidePanelLeftClose,
    LucidePanelLeftOpen,
    LucideUser,
    LucideX,
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  protected readonly menuService = inject(MenuService);
  protected readonly authService = inject(AuthService);

  readonly collapsed = input<boolean>(false);
  readonly mobileOpen = input<boolean>(false);

  readonly toggleCollapse = output<void>();
  readonly closeMobile = output<void>();

  protected readonly displayName = computed(() => {
    const user = this.authService.currentUser();
    return user?.fullName?.trim() || user?.email?.trim() || 'User';
  });

  protected readonly displayRole = computed(
    () => this.authService.userRole() || 'Member',
  );

  protected onNavigate(): void {
    if (this.mobileOpen()) {
      this.closeMobile.emit();
    }
  }
}
