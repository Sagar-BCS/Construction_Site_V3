import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import {
  LucideDownload,
  LucideExternalLink,
  LucideFileText,
  LucideX,
  LucideZoomIn,
  LucideZoomOut,
} from '@lucide/angular';

export interface FileViewerData {
  src: string;
  title?: string;
  fileName?: string;
  mimeType?: string;
}

@Component({
  selector: 'app-file-viewer',
  imports: [
    LucideFileText,
    LucideZoomIn,
    LucideZoomOut,
    LucideDownload,
    LucideExternalLink,
    LucideX,
  ],
  templateUrl: './file-viewer.component.html',
  styleUrl: './file-viewer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileViewerComponent {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly dialogData = inject<FileViewerData | null>(
    MAT_DIALOG_DATA,
    { optional: true },
  );
  private readonly dialogRef = inject(MatDialogRef<FileViewerComponent>, {
    optional: true,
  });

  readonly src = input<string>('');
  readonly title = input<string>('Document preview');
  readonly fileName = input<string>('');
  readonly mimeType = input<string>('');

  protected readonly zoomPercent = signal(100);
  protected readonly isDialog = computed(() => this.dialogRef !== null);

  protected readonly resolvedSrc = computed(
    () => this.dialogData?.src || this.src(),
  );
  protected readonly resolvedTitle = computed(
    () => this.dialogData?.title || this.title() || 'Document preview',
  );
  protected readonly resolvedFileName = computed(
    () => this.dialogData?.fileName || this.fileName() || 'document',
  );
  protected readonly resolvedMimeType = computed(
    () => (this.dialogData?.mimeType || this.mimeType() || '').toLowerCase(),
  );

  protected readonly isSafeUrl = computed(() => {
    const raw = this.resolvedSrc().trim();
    if (!raw) {
      return false;
    }
    return (
      raw.startsWith('https://') ||
      raw.startsWith('http://') ||
      raw.startsWith('blob:') ||
      raw.startsWith('/') ||
      raw.startsWith('data:image/') ||
      raw.startsWith('data:application/pdf')
    );
  });

  protected readonly fileKind = computed<'image' | 'pdf' | 'unsupported' | 'empty'>(() => {
    if (!this.isSafeUrl()) {
      return this.resolvedSrc().trim() ? 'unsupported' : 'empty';
    }

    const mime = this.resolvedMimeType();
    const lowerUrl = this.resolvedSrc().toLowerCase().split('?')[0];
    const lowerName = this.resolvedFileName().toLowerCase();

    if (
      mime.startsWith('image/') ||
      lowerUrl.startsWith('data:image/') ||
      /\.(png|jpe?g|webp|gif)$/.test(lowerUrl) ||
      /\.(png|jpe?g|webp|gif)$/.test(lowerName)
    ) {
      return 'image';
    }

    if (
      mime === 'application/pdf' ||
      lowerUrl.startsWith('data:application/pdf') ||
      lowerUrl.endsWith('.pdf') ||
      lowerName.endsWith('.pdf')
    ) {
      return 'pdf';
    }

    return 'unsupported';
  });

  protected readonly safePdfUrl = computed<SafeResourceUrl | null>(() => {
    if (this.fileKind() !== 'pdf' || !this.isSafeUrl()) {
      return null;
    }
    return this.sanitizer.bypassSecurityTrustResourceUrl(this.resolvedSrc());
  });

  protected zoomIn(): void {
    this.zoomPercent.update((z) => Math.min(250, z + 25));
  }

  protected zoomOut(): void {
    this.zoomPercent.update((z) => Math.max(50, z - 25));
  }

  protected resetZoom(): void {
    this.zoomPercent.set(100);
  }

  protected close(): void {
    this.dialogRef?.close();
  }
}
