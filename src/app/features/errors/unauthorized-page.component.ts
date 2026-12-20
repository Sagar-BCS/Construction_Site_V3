import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideShieldExclamationPoint } from '@lucide/angular';

@Component({
  selector: 'app-unauthorized-page',
  imports: [RouterLink, LucideShieldExclamationPoint],
  templateUrl: './unauthorized-page.component.html',
  styleUrl: './unauthorized-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UnauthorizedPageComponent {}
