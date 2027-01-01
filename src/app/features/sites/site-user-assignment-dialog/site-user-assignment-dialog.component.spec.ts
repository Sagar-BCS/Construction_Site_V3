import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NotificationService } from '../../../core/http/notification.service';
import { SiteService } from '../site.service';
import { SiteUserAssignmentDialogComponent } from './site-user-assignment-dialog.component';

describe('SiteUserAssignmentDialogComponent', () => {
  let fixture: ComponentFixture<SiteUserAssignmentDialogComponent>;
  let siteServiceMock: {
    getSiteUsers: ReturnType<typeof vi.fn>;
    updateSiteUsers: ReturnType<typeof vi.fn>;
  };
  let dialogRefSpy: { close: ReturnType<typeof vi.fn> };
  let notificationSpy: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    siteServiceMock = {
      getSiteUsers: vi.fn().mockResolvedValue({
        siteId: 1,
        assignedUsers: [
          {
            id: 'sup-1',
            fullName: 'Ravi Kumar',
            email: 'ravi@buildcore.local',
            role: 'Supervisor',
            currentSiteName: 'Alpha Tower',
            currentSiteNames: ['Alpha Tower'],
          },
        ],
        availableUsers: [
          {
            id: 'sup-2',
            fullName: 'Suresh Nair',
            email: 'suresh@buildcore.local',
            role: 'Supervisor',
            currentSiteName: null,
            currentSiteNames: [],
          },
          {
            id: 'mgr-1',
            fullName: 'Meera Shah',
            email: 'meera@buildcore.local',
            role: 'Manager',
            currentSiteName: 'Beta Mall',
            currentSiteNames: ['Beta Mall'],
          },
          {
            id: 'mgr-2',
            fullName: 'Karan Mehta',
            email: 'karan@buildcore.local',
            role: 'Manager',
            currentSiteName: null,
            currentSiteNames: [],
          },
          {
            id: 'emp-1',
            fullName: 'Rohan Kulkarni',
            email: 'rohan@buildcore.local',
            role: 'Employee',
            currentSiteName: null,
            currentSiteNames: [],
          },
        ],
      }),
      updateSiteUsers: vi.fn(),
    };
    dialogRefSpy = { close: vi.fn() };
    notificationSpy = { success: vi.fn(), error: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [SiteUserAssignmentDialogComponent],
      providers: [
        { provide: SiteService, useValue: siteServiceMock },
        { provide: MatDialogRef, useValue: dialogRefSpy },
        {
          provide: MAT_DIALOG_DATA,
          useValue: { siteId: 1, siteName: 'Alpha Tower' },
        },
        { provide: NotificationService, useValue: notificationSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SiteUserAssignmentDialogComponent);
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();
  });

  it('displays guardrail badges and blocks assigning a second Supervisor', async () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Supervisor: 1/1');
    expect(text).toContain('Manager: 0/1');
    expect(text).toContain('Ravi Kumar');

    const assignSureshBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Assign Suresh Nair"]',
    ) as HTMLButtonElement;
    assignSureshBtn.click();
    await fixture.whenStable();

    const alertEl = fixture.nativeElement.querySelector(
      '[role="alert"]',
    ) as HTMLElement;
    expect(alertEl).not.toBeNull();
    expect(alertEl.textContent).toContain('at most 1 Supervisor');
  });

  it('filters lists, blocks a second Manager, and saves updated assignments cleanly', async () => {
    const availableSearch = fixture.nativeElement.querySelector(
      'input[aria-label="Search available users"]',
    ) as HTMLInputElement;
    availableSearch.value = 'Meera';
    availableSearch.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Meera Shah');
    expect(fixture.nativeElement.textContent).not.toContain('Rohan Kulkarni');

    // Assign Meera (Manager 1/1)
    (
      fixture.nativeElement.querySelector(
        'button[aria-label="Assign Meera Shah"]',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Manager: 1/1');

    // Clear search and verify 2nd Manager is blocked
    availableSearch.value = '';
    availableSearch.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();

    (
      fixture.nativeElement.querySelector(
        'button[aria-label="Assign Karan Mehta"]',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();
    expect(
      fixture.nativeElement.querySelector('[role="alert"]')?.textContent,
    ).toContain('at most 1 Manager');

    // Assign Rohan (Employee)
    (
      fixture.nativeElement.querySelector(
        'button[aria-label="Assign Rohan Kulkarni"]',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    // Surface server 409 inline without snackbar error
    siteServiceMock.updateSiteUsers.mockRejectedValueOnce(
      new HttpErrorResponse({
        status: 409,
        error: { detail: 'A site can only have one manager.' },
      }),
    );

    const saveBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) =>
      (b as HTMLButtonElement).textContent?.includes('Save assignments'),
    ) as HTMLButtonElement;
    saveBtn.click();
    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();

    expect(
      fixture.nativeElement.querySelector('[role="alert"]')?.textContent,
    ).toContain('A site can only have one manager.');
    expect(notificationSpy.error).not.toHaveBeenCalled();

    // Successful save
    const savedResult = { siteId: 1, assignedUsers: [], availableUsers: [] };
    siteServiceMock.updateSiteUsers.mockResolvedValueOnce(savedResult);
    saveBtn.click();
    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();

    expect(siteServiceMock.updateSiteUsers).toHaveBeenCalledWith(1, [
      'mgr-1',
      'sup-1',
      'emp-1',
    ]);
    expect(notificationSpy.success).toHaveBeenCalledWith(
      'Site user assignments updated.',
    );
    expect(dialogRefSpy.close).toHaveBeenCalledWith(savedResult);
  });
});
