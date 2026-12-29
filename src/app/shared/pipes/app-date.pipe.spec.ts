import { TestBed } from '@angular/core/testing';
import { PreferencesService } from '../../core/config/preferences.service';
import { AppDatePipe } from './app-date.pipe';
import { formatAppDate } from '../utils/date-format.util';

describe('AppDatePipe & formatAppDate', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('formats dates across all supported dateFormat preferences with safe fallback', () => {
    const sample = new Date(2026, 11, 20, 9, 5);
    expect(formatAppDate(sample, 'dd MMM yyyy')).toBe('20 Dec 2026');
    expect(formatAppDate(sample, 'yyyy-MM-dd')).toBe('2026-12-20');
    expect(formatAppDate(sample, 'dd-MM-yyyy')).toBe('20-12-2026');
    expect(formatAppDate(sample, 'dd MMM yyyy', true)).toBe('20 Dec 2026, 09:05');
    expect(formatAppDate('', 'dd MMM yyyy')).toBe('—');
    expect(formatAppDate('not-a-date', 'dd MMM yyyy')).toBe('—');
  });

  it('uses PreferencesService default dateFormat when pipe format is omitted', () => {
    TestBed.configureTestingModule({ providers: [AppDatePipe] });
    const prefs = TestBed.inject(PreferencesService);
    const pipe = TestBed.inject(AppDatePipe);
    const sample = new Date(2026, 0, 5);

    expect(pipe.transform(sample)).toBe('05 Jan 2026');
    prefs.setDateFormat('dd-MM-yyyy');
    expect(pipe.transform(sample)).toBe('05-01-2026');
  });
});
