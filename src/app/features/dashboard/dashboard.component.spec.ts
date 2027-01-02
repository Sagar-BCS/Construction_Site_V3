import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let httpMock: HttpTestingController;
  let dialogSpy: { open: ReturnType<typeof vi.fn> };
  let currentRole = 'Supervisor';

  beforeEach(async () => {
    currentRole = 'Supervisor';
    dialogSpy = { open: vi.fn(() => ({ afterClosed: () => of(null) })) };

    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: AuthService,
          useValue: {
            currentUser: () => ({
              id: 'u1',
              fullName: 'Ravi Kumar',
              email: 'sup@gmail.com',
              role: currentRole,
            }),
            hasAnyRole: (roles: readonly string[]) =>
              roles.includes(currentRole),
          },
        },
        { provide: MatDialog, useValue: dialogSpy },
      ],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(DashboardComponent);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('renders Supervisor field view with site info, attendance, 3-day schedule, and Add shift button', async () => {
    TestBed.tick();
    const req = httpMock.expectOne((r) =>
      r.url.endsWith('/api/v2/dashboard/summary'),
    );

    req.flush({
      role: 'Supervisor',
      isManagementView: false,
      primarySite: {
        siteId: 1,
        siteName: 'Horizon Tower',
        location: 'Sector 44',
        supervisorName: 'Ravi Kumar',
        todayWork: 'Slab reinforcement check',
        googleMapsUrl: 'https://maps.google.com/?q=28.45,77.02',
        crewCount: 14,
      },
      scheduleDays: [
        {
          scheduleId: 10,
          siteId: 1,
          scheduleDate: '2027-01-01',
          startTime: '08:00',
          endTime: '17:00',
          createdBy: 'Ravi Kumar',
          createdAt: '2027-01-01T02:00:00Z',
        },
      ],
      todayAttendance: {
        status: 'Checked In',
        message: 'Currently checked in.',
        entryTime: '2027-01-01T08:05:00Z',
        exitTime: null,
        workedMinutes: null,
      },
      managementOverview: null,
      generatedAt: '2027-01-01T08:10:00Z',
    });

    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Horizon Tower');
    expect(text).toContain('Slab reinforcement check');
    expect(text).toContain('14 workers');
    expect(text).toContain('Checked In');
    expect(text).toContain('08:00 – 17:00');

    const scheduleBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) =>
      (b as HTMLButtonElement).textContent?.includes('Schedule shift'),
    ) as HTMLButtonElement;
    scheduleBtn.click();
    expect(dialogSpy.open).toHaveBeenCalled();
  });

  it('renders graceful unassigned empty state for Employee without site', async () => {
    currentRole = 'Employee';
    TestBed.tick();

    httpMock
      .expectOne((r) => r.url.endsWith('/api/v2/dashboard/summary'))
      .flush({
        role: 'Employee',
        isManagementView: false,
        primarySite: null,
        scheduleDays: [],
        todayAttendance: {
          status: 'NotMarked',
          message: 'You have not checked in today.',
          entryTime: null,
          exitTime: null,
          workedMinutes: null,
        },
        managementOverview: null,
        generatedAt: '2027-01-01T08:10:00Z',
      });

    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('No site assigned yet');
    expect(text).toContain('Not Checked In');
    expect(text).not.toContain('Schedule shift');
  });

  it('renders Management view with 5 KPI cards, zero placeholders, and site operations table', async () => {
    currentRole = 'Admin';
    TestBed.tick();

    httpMock
      .expectOne((r) => r.url.endsWith('/api/v2/dashboard/summary'))
      .flush({
        role: 'Admin',
        isManagementView: true,
        primarySite: null,
        scheduleDays: [],
        todayAttendance: {
          status: 'NotMarked',
          message: 'You have not checked in today.',
          entryTime: null,
          exitTime: null,
          workedMinutes: null,
        },
        managementOverview: {
          activeSitesCount: 3,
          totalAssignedCrewCount: 42,
          activeMachinerySessionsCount: 0,
          pendingExpenseApprovalsCount: 0,
          pendingStockRequestsCount: 0,
          todayPresentUsersCount: 6,
          todayAssignedUsersCount: 10,
          siteSummaries: [
            {
              siteId: 1,
              siteName: 'Metro Depot',
              location: 'Noida',
              supervisorName: 'Vikram Singh',
              crewCount: 20,
              todaySchedule: {
                scheduleId: 5,
                siteId: 1,
                scheduleDate: '2027-01-01',
                startTime: '08:00',
                endTime: '17:00',
                createdBy: 'Admin',
                createdAt: '2027-01-01T02:00:00Z',
              },
              todayPresentUsersCount: 4,
              todayAssignedUsersCount: 5,
            },
          ],
        },
        generatedAt: '2027-01-01T08:10:00Z',
      });

    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Active Sites');
    expect(text).toContain('6/10');
    expect(text).toContain('60%');
    expect(text).toContain('Metro Depot');
    expect(text).toContain('Vikram Singh');
    expect(text).toContain('08:00 – 17:00');
  });
});
