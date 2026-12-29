import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { SiteDetailComponent } from './site-detail.component';

describe('SiteDetailComponent', () => {
  let fixture: ComponentFixture<SiteDetailComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteDetailComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: AuthService,
          useValue: {
            hasAnyRole: (roles: readonly string[]) => roles.includes('Admin'),
          },
        },
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(SiteDetailComponent);
    fixture.componentRef.setInput('id', '12');
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads site detail, users, and workers and switches Info / Users / Workers tabs', async () => {
    TestBed.tick();

    httpMock.expectOne((r) => r.url.endsWith('/api/v2/sites/12')).flush({
      siteId: 12,
      siteName: 'Metro Depot',
      location: 'Noida Sector 62',
      googleMapsUrl: 'https://maps.google.com/?q=28.62,77.36',
      latitude: 28.62,
      longitude: 77.36,
      description: 'Foundation pour and steel framing',
      supervisorId: 'sup-1',
      supervisorName: 'Vikram Singh',
      managerId: 'mgr-1',
      managerName: 'Anita Verma',
      isActive: true,
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: null,
    });

    httpMock
      .expectOne((r) => r.url.endsWith('/api/v2/sites/12/users'))
      .flush({
        siteId: 12,
        assignedUsers: [
          {
            id: 'sup-1',
            fullName: 'Vikram Singh',
            email: 'vikram@buildcore.local',
            role: 'Supervisor',
            currentSiteName: 'Metro Depot',
            currentSiteNames: ['Metro Depot'],
          },
        ],
        availableUsers: [],
      });

    httpMock
      .expectOne((r) => r.url.endsWith('/api/v2/sites/12/workers'))
      .flush({
        siteId: 12,
        assignedWorkerIds: [501],
        assignedWorkers: [],
        availableWorkers: [],
      });

    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Metro Depot');
    expect(text).toContain('Vikram Singh');
    expect(text).toContain('Anita Verma');
    expect(text).toContain('Open map');

    const usersTab = Array.from(
      fixture.nativeElement.querySelectorAll('[role="tab"]'),
    ).find((t) => (t as HTMLElement).textContent?.includes('Users')) as HTMLButtonElement;
    usersTab.click();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('vikram@buildcore.local');

    const workersTab = Array.from(
      fixture.nativeElement.querySelectorAll('[role="tab"]'),
    ).find((t) => (t as HTMLElement).textContent?.includes('Workers')) as HTMLButtonElement;
    workersTab.click();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Worker #501');
  });
});
