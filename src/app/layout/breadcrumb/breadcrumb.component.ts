import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterLink } from '@angular/router';
import { LucideChevronRight } from '@lucide/angular';
import { filter, map, startWith } from 'rxjs';

export interface BreadcrumbItem {
  label: string;
  url: string;
  isActive: boolean;
}

@Component({
  selector: 'app-breadcrumb',
  imports: [RouterLink, LucideChevronRight],
  templateUrl: './breadcrumb.component.html',
  styleUrl: './breadcrumb.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbComponent {
  private readonly router = inject(Router);

  protected readonly breadcrumbs = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      startWith(null),
      map(() => this.buildBreadcrumbs()),
    ),
    { initialValue: [{ label: 'Dashboard', url: '/dashboard', isActive: true }] },
  );

  private buildBreadcrumbs(): BreadcrumbItem[] {
    const crumbs: BreadcrumbItem[] = [];
    let currentNode: ActivatedRouteSnapshot | null =
      this.router?.routerState?.snapshot?.root ?? null;
    let builtUrl = '';

    while (currentNode) {
      const segments = (currentNode.url ?? [])
        .map((segment) => segment?.path)
        .filter((path): path is string => Boolean(path));

      if (segments.length > 0) {
        builtUrl += `/${segments.join('/')}`;
      }

      const dataLabel = currentNode.data?.['breadcrumb'] as string | undefined;
      const fallbackLabel =
        segments.length > 0
          ? this.formatSegment(segments[segments.length - 1])
          : undefined;
      const label = dataLabel ?? fallbackLabel;

      if (label && crumbs[crumbs.length - 1]?.label !== label) {
        crumbs.push({
          label,
          url: builtUrl || '/dashboard',
          isActive: false,
        });
      }

      currentNode = currentNode.firstChild ?? null;
    }

    if (crumbs.length === 0) {
      return [{ label: 'Dashboard', url: '/dashboard', isActive: true }];
    }

    const activePath = (this.router?.url ?? '/dashboard').split('?')[0];
    if (activePath !== '/dashboard' && crumbs[0].url !== '/dashboard') {
      crumbs.unshift({ label: 'Dashboard', url: '/dashboard', isActive: false });
    }

    crumbs[crumbs.length - 1].isActive = true;
    return crumbs;
  }

  private formatSegment(segment: string): string {
    return segment
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }
}
