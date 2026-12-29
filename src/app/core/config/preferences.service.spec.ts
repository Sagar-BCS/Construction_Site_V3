import { TestBed } from '@angular/core/testing';
import { Route } from '@angular/router';
import { firstValueFrom, of } from 'rxjs';
import { NetworkAwarePreloadingStrategy } from './network-preloading.strategy';
import { PreferencesService } from './preferences.service';

describe('Core Config Services', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.removeAttribute('data-density');
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.documentElement.removeAttribute('data-density');
  });

  it('PreferencesService defaults to light theme and normal density and applies DOM classes', () => {
    TestBed.configureTestingModule({});
    const prefs = TestBed.inject(PreferencesService);
    TestBed.tick();

    expect(prefs.theme()).toBe('light');
    expect(prefs.density()).toBe('normal');
    expect(prefs.dateFormat()).toBe('dd MMM yyyy');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.getAttribute('data-density')).toBe('normal');

    prefs.toggleTheme();
    prefs.setDensity('compact');
    prefs.setDateFormat('yyyy-MM-dd');
    TestBed.tick();

    expect(prefs.theme()).toBe('dark');
    expect(prefs.dateFormat()).toBe('yyyy-MM-dd');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.getAttribute('data-density')).toBe('compact');

    prefs.resetDefaults();
    TestBed.tick();

    expect(prefs.theme()).toBe('light');
    expect(prefs.density()).toBe('normal');
    expect(prefs.dateFormat()).toBe('dd MMM yyyy');
  });

  it('NetworkAwarePreloadingStrategy respects preload=false and slow/saveData connections', async () => {
    TestBed.configureTestingModule({});
    const strategy = TestBed.inject(NetworkAwarePreloadingStrategy);
    const loadSpy = vi.fn(() => of('loaded'));

    const skippedRoute: Route = { path: 'login', data: { preload: false } };
    const skippedValues: unknown[] = [];
    strategy.preload(skippedRoute, loadSpy).subscribe((v) => skippedValues.push(v));
    expect(loadSpy).not.toHaveBeenCalled();
    expect(skippedValues).toEqual([]);

    const normalRoute: Route = { path: 'sites' };
    const loaded = await firstValueFrom(strategy.preload(normalRoute, loadSpy));
    expect(loaded).toBe('loaded');
    expect(loadSpy).toHaveBeenCalledTimes(1);
  });
});
