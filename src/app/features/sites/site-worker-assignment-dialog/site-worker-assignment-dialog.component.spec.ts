import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NotificationService } from '../../../core/http/notification.service';
import { SiteService } from '../site.service';
import { SiteWorkerAssignmentDialogComponent } from './site-worker-assignment-dialog.component';

describe('SiteWorkerAssignmentDialogComponent', () => {
  let fixture: ComponentFixture<SiteWorkerAssignmentDialogComponent>;
  let siteServiceMock: {
    getSiteWorkers: ReturnType<typeof vi.fn>;
    updateSiteWorkers: ReturnType<typeof vi.fn>;
  };
  let dialogRefSpy: { close: ReturnType<typeof vi.fn> };
  let notificationSpy: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    siteServiceMock = {
      getSiteWorkers: vi.fn().mockResolvedValue({
        siteId: 5,
        assignedWorkerIds: [10],
        assignedWorkers: [
          {
            workerId: 10,
            fullName: 'Mahesh Yadav [CTR-01 | Mason]',
            category: 'Skilled',
            subcategoryName: 'Mason',
          },
        ],
        availableWorkers: [
          {
            workerId: 25,
            fullName: 'Imran Khan [CTR-02 | Electrician]',
            category: 'Skilled',
            subcategoryName: 'Electrician',
          },
          {
            workerId: 30,
            fullName: 'Deepak Verma [CTR-01 | Helper]',
            category: 'Unskilled',
            subcategoryName: 'Helper',
          },
        ],
      }),
      updateSiteWorkers: vi.fn(),
    };
    dialogRefSpy = { close: vi.fn() };
    notificationSpy = { success: vi.fn(), error: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [SiteWorkerAssignmentDialogComponent],
      providers: [
        { provide: SiteService, useValue: siteServiceMock },
        { provide: MatDialogRef, useValue: dialogRefSpy },
        {
          provide: MAT_DIALOG_DATA,
          useValue: { siteId: 5, siteName: 'Metro Depot' },
        },
        { provide: NotificationService, useValue: notificationSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SiteWorkerAssignmentDialogComponent);
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();
  });

  it('filters workers by trade, transfers workers between lists, and saves', async () => {
    const searchInput = fixture.nativeElement.querySelector(
      'input[aria-label="Search available workers"]',
    ) as HTMLInputElement;
    searchInput.value = 'Electrician';
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Imran Khan');
    expect(fixture.nativeElement.textContent).not.toContain('Deepak Verma');

    (
      fixture.nativeElement.querySelector(
        'button[aria-label="Assign Imran Khan [CTR-02 | Electrician]"]',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Assigned: 2');

    // Remove Mahesh
    (
      fixture.nativeElement.querySelector(
        'button[aria-label="Remove Mahesh Yadav [CTR-01 | Mason]"]',
      ) as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Assigned: 1');

    // Verify inline alert on failure
    siteServiceMock.updateSiteWorkers.mockRejectedValueOnce(
      new HttpErrorResponse({
        status: 400,
        error: { detail: 'All worker IDs must be active.' },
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
    ).toContain('All worker IDs must be active.');
    expect(notificationSpy.error).not.toHaveBeenCalled();

    // Verify success save
    const saved = {
      siteId: 5,
      assignedWorkerIds: [25],
      assignedWorkers: [],
      availableWorkers: [],
    };
    siteServiceMock.updateSiteWorkers.mockResolvedValueOnce(saved);
    saveBtn.click();
    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();

    expect(siteServiceMock.updateSiteWorkers).toHaveBeenCalledWith(5, [25]);
    expect(notificationSpy.success).toHaveBeenCalledWith(
      'Site worker assignments updated.',
    );
    expect(dialogRefSpy.close).toHaveBeenCalledWith(saved);
  });
});
