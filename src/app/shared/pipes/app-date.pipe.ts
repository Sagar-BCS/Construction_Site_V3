import { Pipe, PipeTransform, inject } from '@angular/core';
import { PreferencesService } from '../../core/config/preferences.service';
import { DateFormatPreference } from '../../core/models/preferences.model';
import { formatAppDate } from '../utils/date-format.util';

@Pipe({
  name: 'appDate',
  pure: true,
})
export class AppDatePipe implements PipeTransform {
  private readonly preferences = inject(PreferencesService);

  transform(
    value: Date | string | number | null | undefined,
    format?: DateFormatPreference,
    includeTime = false,
  ): string {
    return formatAppDate(
      value,
      format ?? this.preferences.dateFormat(),
      includeTime,
    );
  }
}
