import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { BreadcrumbComponent } from './breadcrumb.component';

@Component({
  selector: 'app-dummy-sites',
  template: '<p>Sites View</p>',
})
class DummySitesComponent {}

@Component({
  selector: 'app-dummy-dashboard',
  template: '<p>Dashboard View</p>',
})
class DummyDashboardComponent {}

describe('BreadcrumbComponent', () => {
  it('renders Dashboard breadcrumb cleanly on navigation without throwing', async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'dashboard',
            data: { breadcrumb: 'Dashboard' },
            component: DummyDashboardComponent,
          },
          {
            path: 'sites',
            data: { breadcrumb: 'Sites' },
            component: DummySitesComponent,
          },
        ]),
      ],
    }).compileComponents();

    const router = TestBed.inject(Router);
    await RouterTestingHarness.create('/dashboard');

    const fixture = TestBed.createComponent(BreadcrumbComponent);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Dashboard');

    await router.navigateByUrl('/sites');
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Dashboard');
    expect(fixture.nativeElement.textContent).toContain('Sites');
  });
});
