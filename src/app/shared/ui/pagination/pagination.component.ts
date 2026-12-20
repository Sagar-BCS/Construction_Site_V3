import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';

@Component({
  selector: 'app-pagination',
  imports: [MatPaginatorModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationComponent {
  readonly length = input<number>(0);
  readonly pageSize = input<number>(10);
  readonly pageIndex = input<number>(0);
  readonly pageSizeOptions = input<readonly number[]>([10, 25, 50, 100]);
  readonly showFirstLastButtons = input<boolean>(true);

  readonly pageChange = output<PageEvent>();

  protected onPage(event: PageEvent): void {
    this.pageChange.emit(event);
  }
}
