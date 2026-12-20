import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import {
  LucideCircleCheck,
  LucideHardHat,
  LucideMoon,
  LucideSun,
} from '@lucide/angular';
import { PreferencesService } from '../../../core/config/preferences.service';

@Component({
  selector: 'app-auth-shell',
  imports: [LucideHardHat, LucideSun, LucideMoon, LucideCircleCheck],
  templateUrl: './auth-shell.component.html',
  styleUrl: './auth-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthShellComponent {
  protected readonly preferences = inject(PreferencesService);
  readonly showDevBadge = input(false);
}
