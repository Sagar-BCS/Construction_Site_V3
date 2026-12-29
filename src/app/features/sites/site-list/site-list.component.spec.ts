import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/http/notification.service';
import { SiteListComponent } from './site-list.component';

describe('SiteListComponent', () => {
  let fixture: ComponentFixture<SiteListComponent>;
  let httpMock: HttpTestingController;
  let dialogSpy: { open: ReturnType<typeof vi.fn> };
  let notificationSpy: { success: ReturnType<typeof vi.fn> };
  let currentRole = 'Admin';

  beforeEach(async () => {
    currentRole = 'Admin';
    dialogSpy = {
      open: vi.fn(() => ({ afterClosed: () => of(null) })),
    };
    notificationSpy = { success: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [SiteListComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: AuthService,
          useValue: {
            hasAnyRole: (roles: readonly string[]) => roles.includes(currentRole),
          },
        },
        { provide: MatDialog, useValue: dialogSpy },
        { provide: NotificationService, useValue: notificationSpy },
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(SiteListComponent);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads paginated sites and renders Supervisor, Manager, and status badges', async () => {
    TestBed.tick();
    const req = httpMock.expectOne((r) => r.url.includes('/api/v2/sites'));
    expect(req.request.method).toBe('GET');
    expect(req.request.url).toContain('page=1');
    expect(req.request.url).toContain('pageSize=10');

    req.flush({
      items: [
        {
          siteId: 101,
          siteName: 'Horizon Tower',
          location: 'Sector 44, Gurugram',
          supervisorId: 'sup-1',
          supervisorName: 'Ravi Kumar',
          managerId: 'mgr-1',
          managerName: 'Meera Shah',
          assignedUserCount: 4,
          assignedWorkerCount: 18,
          isActive: true,
          createdAt: '2026-12-01T08:00:00Z',
        },
      ],
      totalCount: 1,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    });

    await fixture.whenStable();
    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Horizon Tower');
    expect(text).toContain('Ravi Kumar');
    expect(text).toContain('Meera Shah');
    expect(text).toContain('Active');
  });

  it('filters by Active status and triggers Add Site dialog for Admin', async () => {
    TestBed.tick();
    httpMock
      .expectOne((r) => r.url.includes('/api/v2/sites'))
      .flush({ items: [], totalCount: 0, page: 1, pageSize: 10 });
    await fixture.whenStable();

    const activeBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) => (b as HTMLButtonElement).textContent?.trim() === 'active') as HTMLButtonElement;
    activeBtn.click();
    TestBed.tick();

    const filteredReq = httpMock.expectOne((r) =>
      r.url.includes('isActive=true'),
    );
    filteredReq.flush({ items: [], totalCount: 0, page: 1, pageSize: 10 });
    await fixture.whenStable();

    const addBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) => (b as HTMLButtonElement).textContent?.includes('Add site')) as HTMLButtonElement;
    addBtn.click();
    expect(dialogSpy.open).toHaveBeenCalled();
  });
});
