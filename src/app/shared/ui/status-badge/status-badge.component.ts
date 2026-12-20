import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type StatusBadgeVariant =
  | 'neutral'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger';

const VARIANT_CLASSES: Record<StatusBadgeVariant, string> = {
  neutral:
    'border-slate-300 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
  info:
    'border-blue-300 bg-blue-100 text-blue-900 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200',
  success:
    'border-emerald-300 bg-emerald-100 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
  warning:
    'border-amber-300 bg-amber-100 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200',
  danger:
    'border-red-300 bg-red-100 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-200',
};

const DOT_CLASSES: Record<StatusBadgeVariant, string> = {
  neutral: 'bg-slate-500 dark:bg-slate-400',
  info: 'bg-blue-700 dark:bg-blue-400',
  success: 'bg-emerald-700 dark:bg-emerald-400',
  warning: 'bg-amber-700 dark:bg-amber-400',
  danger: 'bg-red-700 dark:bg-red-400',
};

@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadgeComponent {
  readonly label = input.required<string>();
  readonly variant = input<StatusBadgeVariant>('neutral');
  readonly showDot = input<boolean>(true);

  protected readonly badgeClasses = computed(
    () =>
      `inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5 ${VARIANT_CLASSES[this.variant()]}`,
  );

  protected readonly dotClasses = computed(
    () => `h-1.5 w-1.5 shrink-0 rounded-full ${DOT_CLASSES[this.variant()]}`,
  );
}
