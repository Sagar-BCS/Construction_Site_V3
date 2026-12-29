import { DateFormatPreference } from '../../core/models/preferences.model';

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function formatAppDate(
  value: Date | string | number | null | undefined,
  format: DateFormatPreference = 'dd MMM yyyy',
  includeTime = false,
): string {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  const day = String(date.getDate()).padStart(2, '0');
  const monthIndex = date.getMonth();
  const monthNum = String(monthIndex + 1).padStart(2, '0');
  const monthShort = MONTHS_SHORT[monthIndex];
  const year = date.getFullYear();

  let datePart: string;
  switch (format) {
    case 'yyyy-MM-dd':
      datePart = `${year}-${monthNum}-${day}`;
      break;
    case 'dd-MM-yyyy':
      datePart = `${day}-${monthNum}-${year}`;
      break;
    case 'dd MMM yyyy':
    default:
      datePart = `${day} ${monthShort} ${year}`;
      break;
  }

  if (!includeTime) {
    return datePart;
  }

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${datePart}, ${hours}:${minutes}`;
}
