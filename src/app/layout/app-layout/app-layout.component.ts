import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommandPaletteComponent } from '../command-palette/command-palette.component';
import { HeaderComponent } from '../header/header.component';
import { MobileBottomBarComponent } from '../mobile-bottom-bar/mobile-bottom-bar.component';
import { SidebarComponent } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-layout',
  imports: [
    RouterOutlet,
    SidebarComponent,
    HeaderComponent,
    CommandPaletteComponent,
    MobileBottomBarComponent,
  ],
  templateUrl: './app-layout.component.html',
  styleUrl: './app-layout.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'onWindowKeydown($event)',
  },
})
export class AppLayoutComponent {
  protected readonly sidebarCollapsed = signal(false);
  protected readonly mobileSidebarOpen = signal(false);
  protected readonly commandPaletteOpen = signal(false);

  protected toggleCollapse(): void {
    this.sidebarCollapsed.update((collapsed) => !collapsed);
  }

  protected toggleMobileSidebar(): void {
    this.mobileSidebarOpen.update((open) => !open);
  }

  protected closeMobileSidebar(): void {
    this.mobileSidebarOpen.set(false);
  }

  protected openCommandPalette(): void {
    this.commandPaletteOpen.set(true);
  }

  protected closeCommandPalette(): void {
    this.commandPaletteOpen.set(false);
  }

  protected onWindowKeydown(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.commandPaletteOpen.update((open) => !open);
    }
  }
}
