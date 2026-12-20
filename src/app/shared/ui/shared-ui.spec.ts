import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  ConfirmDialogComponent,
  EmptyStateComponent,
  FileViewerComponent,
  PaginationComponent,
  StatusBadgeComponent,
} from './index';

@Component({
  imports: [
    StatusBadgeComponent,
    EmptyStateComponent,
    PaginationComponent,
    FileViewerComponent,
  ],
  template: `
    <app-status-badge label="Approved" variant="success" />
    <app-empty-state
      title="No records"
      description="Create one to begin"
      actionLabel="Add item"
      (actionClick)="clicked = true"
    />
    <app-pagination [length]="50" [pageSize]="10" [pageIndex]="1" />
    <app-file-viewer [src]="viewerSrc" title="Receipt" fileName="receipt.png" />
  `,
})
class SharedUiHostComponent {
  clicked = false;
  viewerSrc = 'https://example.com/receipt.png';
}

describe('Shared UI Primitives', () => {
  it('renders StatusBadge, EmptyState, Pagination, and FileViewer cleanly', async () => {
    await TestBed.configureTestingModule({
      imports: [SharedUiHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(SharedUiHostComponent);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Approved');
    expect(el.textContent).toContain('No records');
    expect(el.querySelector('mat-paginator')).not.toBeNull();

    const addBtn = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Add item',
    );
    addBtn?.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.clicked).toBe(true);

    const img = el.querySelector('img') as HTMLImageElement;
    expect(img).not.toBeNull();
    expect(img.src).toBe('https://example.com/receipt.png');

    const zoomIn = el.querySelector(
      'button[aria-label="Zoom in"]',
    ) as HTMLButtonElement;
    zoomIn.click();
    await fixture.whenStable();
    expect(el.textContent).toContain('125%');
  });

  it('blocks unsafe javascript: URLs in FileViewerComponent', async () => {
    await TestBed.configureTestingModule({
      imports: [FileViewerComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(FileViewerComponent);
    fixture.componentRef.setInput('src', 'javascript:alert(1)');
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.querySelector('iframe')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain(
      'Inline preview is unavailable',
    );
  });

  it('closes ConfirmDialogComponent with true on confirm and false on cancel', async () => {
    const closeSpy = vi.fn();

    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
      providers: [
        { provide: MatDialogRef, useValue: { close: closeSpy } },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            title: 'Delete machinery type?',
            message: 'This action cannot be undone.',
            confirmText: 'Delete',
            variant: 'danger',
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    await fixture.whenStable();

    const deleteBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) => (b as HTMLButtonElement).textContent?.trim() === 'Delete') as HTMLButtonElement;
    deleteBtn.click();
    expect(closeSpy).toHaveBeenCalledWith(true);

    const cancelBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button'),
    ).find((b) => (b as HTMLButtonElement).textContent?.trim() === 'Cancel') as HTMLButtonElement;
    cancelBtn.click();
    expect(closeSpy).toHaveBeenCalledWith(false);
  });
});
