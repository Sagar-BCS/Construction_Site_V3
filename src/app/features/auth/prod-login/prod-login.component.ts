import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AuthShellComponent } from '../auth-shell/auth-shell.component';
import { LoginCardComponent } from '../login-card/login-card.component';

@Component({
  selector: 'app-prod-login',
  imports: [AuthShellComponent, LoginCardComponent],
  templateUrl: './prod-login.component.html',
  styleUrl: './prod-login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProdLoginComponent {}
