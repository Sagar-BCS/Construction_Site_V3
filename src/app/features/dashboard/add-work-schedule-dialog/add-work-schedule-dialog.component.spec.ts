import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/http/notification.service';
import { DashboardService } from '../dashboard.service';
import { AddWorkScheduleDialogComponent } from './add-work-schedule-dialog.component';

describe('AddWorkScheduleDialogComponent', () => {
  let fixture: ComponentFixture<AddWorkScheduleDialogComponent>;
  let dashboardServiceMock: {
    getSchedulePresets: ReturnType<typeof vi.fn>;
    createSchedulePreset: ReturnType<typeof vi.fn>;
    updateSchedulePreset: ReturnType<typeof vi.fn>;
    deleteSchedulePreset: ReturnType<typeof vi.fn>;
    resetSchedulePresets: ReturnType<typeof vi.fn>;
    createSchedule: ReturnType<typeof vi.fn>;
  };
  let dialogRefSpy: { close: ReturnType<typeof vi.fn> };
  let notificationSpy: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    dashboardServiceMock = {
      getSchedulePresets: vi.fn().mockResolvedValue([
        {
          presetId: 1,
          label: 'Whole Day',
          startTime: '08:00',
          endTime: '17:00',
          userId: null,
          siteId: null,
          isDefault: true,
          displayOrder: 1,
        },
        {
          presetId: 2,
          label: 'Morning',
          startTime: '08:00',
          endTime: '12:00',
          userId: null,
          siteId: null,
          isDefault: true,
          displayOrder: 2,
        },
        {
          presetId: 9,
          label: 'Custom Early',
          startTime: '06:30',
          endTime: '14:30',
          userId: 'u1',
          siteId: 1,
          isDefault: false,
          displayOrder: 5,
        },
      ]),
      createSchedulePreset: vi.fn(),
      updateSchedulePreset: vi.fn(),
      deleteSchedulePreset: vi.fn(),
      resetSchedulePresets: vi.fn(),
      createSchedule: vi.fn(),
    };
    dialogRefSpy = { close: vi.fn() };
    notificationSpy = { success: vi.fn(), error: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [AddWorkScheduleDialogComponent],
      providers: [
        { provide: DashboardService, useValue: dashboardServiceMock },
        {
          provide: AuthService,
          useValue: {
            hasAnyRole: (roles: readonly string[]) =>
              roles.includes('Supervisor'),
          },
        },
        { provide: MatDialogRef, useValue: dialogRefSpy },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            defaultSiteId: 1,
            siteName: 'Horizon Tower',
            sites: [{ siteId: 1, siteName: 'Horizon Tower' }],
          },
        },
        { provide: NotificationService, useValue: notificationSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AddWorkScheduleDialogComponent);
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();
  });

  it('loads SQL presets, applies Morning preset, and creates/deletes/resets custom presets', async () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Whole Day');
    expect(text).toContain('Morning');
    expect(text).toContain('Custom Early');

    // Click Morning preset
    const morningBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) =>
      (b as HTMLButtonElement).textContent?.includes('Morning'),
    ) as HTMLButtonElement;
    morningBtn.click();
    await fixture.whenStable();

    const timeInputs = Array.from(
      fixture.nativeElement.querySelectorAll('input[type="time"]'),
    ) as HTMLInputElement[];
    expect(timeInputs[0].value).toBe('08:00');
    expect(timeInputs[1].value).toBe('12:00');

    // Delete custom preset
    dashboardServiceMock.deleteSchedulePreset.mockResolvedValueOnce(undefined);
    const deleteCustomBtn = fixture.nativeElement.querySelector(
      'button[aria-label="Delete preset Custom Early"]',
    ) as HTMLButtonElement;
    deleteCustomBtn.click();
    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();

    expect(dashboardServiceMock.deleteSchedulePreset).toHaveBeenCalledWith(9);
    expect(fixture.nativeElement.textContent).not.toContain('Custom Early');

    // Add new custom preset
    const newPresetBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) =>
      (b as HTMLButtonElement).textContent?.includes('New preset'),
    ) as HTMLButtonElement;
    newPresetBtn.click();
    await fixture.whenStable();

    const labelInput = fixture.nativeElement.querySelector(
      'input[placeholder*="Concrete"]',
    ) as HTMLInputElement;
    labelInput.value = 'Concrete Shift';
    labelInput.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();

    dashboardServiceMock.createSchedulePreset.mockResolvedValueOnce({
      presetId: 12,
      label: 'Concrete Shift',
      startTime: '08:00',
      endTime: '12:00',
      userId: 'u1',
      siteId: 1,
      isDefault: false,
      displayOrder: 6,
    });

    const savePresetBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) =>
      (b as HTMLButtonElement).textContent?.includes('Save preset'),
    ) as HTMLButtonElement;
    savePresetBtn.click();
    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();

    expect(dashboardServiceMock.createSchedulePreset).toHaveBeenCalledWith({
      label: 'Concrete Shift',
      startTime: '08:00',
      endTime: '12:00',
      siteId: 1,
    });
    expect(fixture.nativeElement.textContent).toContain('Concrete Shift');

    // Reset presets
    dashboardServiceMock.resetSchedulePresets.mockResolvedValueOnce([
      {
        presetId: 1,
        label: 'Whole Day',
        startTime: '08:00',
        endTime: '17:00',
        userId: null,
        siteId: null,
        isDefault: true,
        displayOrder: 1,
      },
    ]);
    const resetBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) =>
      (b as HTMLButtonElement).textContent?.trim() === 'Reset',
    ) as HTMLButtonElement;
    resetBtn.click();
    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();

    expect(dashboardServiceMock.resetSchedulePresets).toHaveBeenCalledWith(1);
    expect(notificationSpy.success).toHaveBeenCalledWith(
      'Shift presets reset to defaults.',
    );
  });

  it('validates schedule date, displays 409 inline alert without snackbar, and submits cleanly', async () => {
    const saveShiftBtn = fixture.nativeElement.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;
    expect(saveShiftBtn.disabled).toBe(false);

    saveShiftBtn.click();
    await fixture.whenStable();

    const dateError = fixture.nativeElement.querySelector(
      '[data-testid="schedule-date-error"]',
    ) as HTMLElement | null;
    expect(dateError?.textContent?.trim()).toBe('Schedule date is required');
    expect(dashboardServiceMock.createSchedule).not.toHaveBeenCalled();

    // Pick Today
    const todayBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) =>
      (b as HTMLButtonElement).textContent?.trim() === 'Today',
    ) as HTMLButtonElement;
    todayBtn.click();
    await fixture.whenStable();

    // Surface 409 conflict inline without duplicate snackbar
    dashboardServiceMock.createSchedule.mockRejectedValueOnce(
      new HttpErrorResponse({
        status: 409,
        error: { detail: 'A schedule already exists for today.' },
      }),
    );
    saveShiftBtn.click();
    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();

    expect(
      fixture.nativeElement.querySelector('[role="alert"]')?.textContent,
    ).toContain('A schedule already exists for today.');
    expect(notificationSpy.error).not.toHaveBeenCalled();

    // Save cleanly
    const createdSchedule = {
      scheduleId: 77,
      siteId: 1,
      scheduleDate: '2027-01-01',
      startTime: '08:00',
      endTime: '17:00',
      createdBy: 'u1',
      createdAt: '2027-01-01T08:00:00Z',
    };
    dashboardServiceMock.createSchedule.mockResolvedValueOnce(createdSchedule);
    saveShiftBtn.click();
    await new Promise((r) => setTimeout(r, 0));
    await fixture.whenStable();

    expect(notificationSpy.success).toHaveBeenCalledWith(
      'Work schedule saved.',
    );
    expect(dialogRefSpy.close).toHaveBeenCalledWith(createdSchedule);
  });
});
