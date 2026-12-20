import { TestBed } from '@angular/core/testing';
import { TokenService } from './token.service';

describe('TokenService', () => {
  let service: TokenService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(TokenService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('stores and validates an active session', () => {
    const futureIso = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    service.setSession('jwt-token-123', futureIso, {
      id: '10',
      fullName: 'Site Manager',
      email: 'manager@gmail.com',
      role: 'Manager',
    });

    expect(service.isAuthenticated()).toBe(true);
    expect(service.getValidToken()).toBe('jwt-token-123');
    expect(service.user()?.role).toBe('Manager');
  });

  it('auto-clears expired tokens', () => {
    const pastIso = new Date(Date.now() - 60 * 1000).toISOString();
    service.setSession('expired-token', pastIso, {
      id: '10',
      fullName: 'Site Manager',
      email: 'manager@gmail.com',
      role: 'Manager',
    });

    expect(service.isAuthenticated()).toBe(false);
    expect(service.getValidToken()).toBeNull();
    expect(service.user()).toBeNull();
  });
});
