import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  LucideBuilding,
  LucideShieldCheck,
  LucideUser,
  LucideUsers,
  LucideWrench,
} from '@lucide/angular';
import { LoginRequest, UserRole } from '../../../core/models/auth.model';
import { AuthShellComponent } from '../auth-shell/auth-shell.component';
import { LoginCardComponent } from '../login-card/login-card.component';

interface DevQuickFillPreset {
  role: UserRole;
  label: string;
  email: string;
  password: string;
}

const DEV_PRESETS: readonly DevQuickFillPreset[] = [
  {
    role: 'SuperAdmin',
    label: 'SuperAdmin',
    email: 'superadmin@gmail.com',
    password: 'Password123',
  },
  {
    role: 'Admin',
    label: 'Admin',
    email: 'admin@gmail.com',
    password: 'Password123',
  },
  {
    role: 'Manager',
    label: 'Manager',
    email: 'manager@gmail.com',
    password: 'Password123',
  },
  {
    role: 'Supervisor',
    label: 'Supervisor',
    email: 'sup@gmail.com',
    password: 'Password123',
  },
  {
    role: 'Employee',
    label: 'Employee',
    email: 'emp@gmail.com',
    password: 'Password123',
  },
];

@Component({
  selector: 'app-dev-login',
  imports: [
    AuthShellComponent,
    LoginCardComponent,
    LucideShieldCheck,
    LucideBuilding,
    LucideUsers,
    LucideWrench,
    LucideUser,
  ],
  templateUrl: './dev-login.component.html',
  styleUrl: './dev-login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DevLoginComponent {
  protected readonly presets = DEV_PRESETS;
  protected readonly selectedCredentials = signal<LoginRequest | null>(null);
  protected readonly prefillNonce = signal(0);
  protected readonly activeRole = signal<UserRole | null>(null);

  protected fillPreset(preset: DevQuickFillPreset): void {
    this.activeRole.set(preset.role);
    this.selectedCredentials.set({
      email: preset.email,
      password: preset.password,
    });
    this.prefillNonce.update((n) => n + 1);
  }
}
