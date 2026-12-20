import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  LucideBriefcase,
  LucideBuilding,
  LucideCalendarCheck,
  LucideChartColumn,
  LucideCompass,
  LucideFileText,
  LucideHardHat,
  LucideLayoutDashboard,
  LucidePackage,
  LucideReceipt,
  LucideSettings,
  LucideTractor,
  LucideUsers,
} from '@lucide/angular';
import { NavIconKey } from '../../core/models/menu.model';

@Component({
  selector: 'app-nav-icon',
  imports: [
    LucideLayoutDashboard,
    LucideCalendarCheck,
    LucideBuilding,
    LucideUsers,
    LucideHardHat,
    LucideBriefcase,
    LucidePackage,
    LucideTractor,
    LucideChartColumn,
    LucideReceipt,
    LucideFileText,
    LucideSettings,
    LucideCompass,
  ],
  templateUrl: './nav-icon.component.html',
  styleUrl: './nav-icon.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavIconComponent {
  readonly icon = input.required<NavIconKey>();
  readonly iconClass = input<string>('h-5 w-5 shrink-0');
}
