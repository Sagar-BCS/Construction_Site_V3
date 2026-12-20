import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
  afterNextRender,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  FormField,
  email,
  form,
  maxLength,
  required,
  submit,
} from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  LucideCircleExclamationPoint,
  LucideEye,
  LucideEyeOff,
  LucideLock,
  LucideLogIn,
  LucideMail,
} from '@lucide/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { LoginRequest } from '../../../core/models/auth.model';

@Component({
  selector: 'app-login-card',
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    LucideMail,
    LucideLock,
    LucideEye,
    LucideEyeOff,
    LucideCircleExclamationPoint,
    LucideLogIn,
  ],
  templateUrl: './login-card.component.html',
  styleUrl: './login-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginCardComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly prefill = input<LoginRequest | null>(null);
  readonly prefillNonce = input<number>(0);

  private readonly emailInput =
    viewChild<ElementRef<HTMLInputElement>>('emailInput');

  protected readonly model = signal<LoginRequest>({
    email: '',
    password: '',
  });

  protected readonly loginForm = form(this.model, (s) => {
    required(s.email, { message: 'Email address is required' });
    email(s.email, { message: 'Enter a valid email address' });
    required(s.password, { message: 'Password is required' });
    maxLength(s.password, 128, {
      message: 'Password cannot exceed 128 characters',
    });
  });

  protected readonly hidePassword = signal(true);
  protected readonly isSubmitting = signal(false);
  protected readonly apiError = signal('');

  protected readonly sessionExpiredNotice = computed(
    () => this.route.snapshot.queryParamMap.get('reason') === 'session-expired',
  );

  constructor() {
    afterNextRender(() => {
      this.emailInput()?.nativeElement.focus();
    });

    effect(() => {
      const nonce = this.prefillNonce();
      const credentials = this.prefill();
      if (nonce > 0 && credentials) {
        this.model.set({
          email: credentials.email,
          password: credentials.password,
        });
        this.apiError.set('');
      }
    });
  }

  protected togglePasswordVisibility(): void {
    this.hidePassword.update((hidden) => !hidden);
  }

  protected onSubmit(): void {
    if (this.isSubmitting()) {
      return;
    }

    this.apiError.set('');

    void submit(this.loginForm, async () => {
      this.isSubmitting.set(true);
      try {
        await this.authService.login(this.model());
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const target =
          returnUrl &&
          returnUrl.startsWith('/') &&
          !returnUrl.startsWith('//')
            ? returnUrl
            : '/dashboard';
        await this.router.navigateByUrl(target);
      } catch (err: unknown) {
        this.apiError.set(this.authService.getErrorMessage(err));
      } finally {
        this.isSubmitting.set(false);
      }
    });
  }
}
