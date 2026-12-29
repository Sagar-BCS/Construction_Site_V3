import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NotificationService } from '../../../core/http/notification.service';
import { SiteService } from '../site.service';
import { SiteFormDialogComponent } from './site-form-dialog.component';

describe('SiteFormDialogComponent', () => {
  let fixture: ComponentFixture<SiteFormDialogComponent>;
  let siteServiceMock: {
    createSite: ReturnType<typeof vi.fn>;
    updateSite: ReturnType<typeof vi.fn>;
    getSiteById: ReturnType<typeof vi.fn>;
    getSiteUsers: ReturnType<typeof vi.fn>;
  };
  let dialogRefSpy: { close: ReturnType<typeof vi.fn> };
  let notificationSpy: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    siteServiceMock = {
      createSite: vi.fn(),
      updateSite: vi.fn(),
      getSiteById: vi.fn(),
      getSiteUsers: vi.fn(),
    };
    dialogRefSpy = { close: vi.fn() };
    notificationSpy = { success: vi.fn(), error: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [SiteFormDialogComponent],
      providers: [
        { provide: SiteService, useValue: siteServiceMock },
        { provide: MatDialogRef, useValue: dialogRefSpy },
        { provide: MAT_DIALOG_DATA, useValue: null },
        { provide: NotificationService, useValue: notificationSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SiteFormDialogComponent);
    await fixture.whenStable();
  });

  it('keeps submit clickable when invalid, shows validation errors, and handles inline role="alert"', async () => {
    const submitBtn = fixture.nativeElement.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;
    expect(submitBtn.disabled).toBe(false);

    submitBtn.click();
    await fixture.whenStable();

    const errors = Array.from(
      fixture.nativeElement.querySelectorAll('mat-error'),
    ) as HTMLElement[];
    expect(errors.map((e) => e.textContent?.trim())).toContain(
      'Site name is required',
    );
    expect(errors.map((e) => e.textContent?.trim())).toContain(
      'Location is required',
    );
    expect(siteServiceMock.createSite).not.toHaveBeenCalled();

    const inputs = Array.from(
      fixture.nativeElement.querySelectorAll('input'),
    ) as HTMLInputElement[];
    const setVal = (el: HTMLInputElement, val: string) => {
      el.value = val;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };

    setVal(inputs[0], 'Bridge Span 4');
    setVal(inputs[1], 'Pune West');
    await fixture.whenStable();

    siteServiceMock.createSite.mockRejectedValueOnce(new Error('Duplicate site'));
    submitBtn.click();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    expect(notificationSpy.error).not.toHaveBeenCalled();

    const created = { siteId: 9, siteName: 'Bridge Span 4' };
    siteServiceMock.createSite.mockResolvedValueOnce(created);
    submitBtn.click();
    await fixture.whenStable();

    expect(siteServiceMock.createSite).toHaveBeenCalledWith({
      siteName: 'Bridge Span 4',
      location: 'Pune West',
      googleMapsUrl: null,
      latitude: null,
      longitude: null,
      supervisorId: null,
      description: null,
    });
    expect(notificationSpy.success).toHaveBeenCalledWith(
      'Site created successfully.',
    );
    expect(dialogRefSpy.close).toHaveBeenCalledWith(created);
  });
});
