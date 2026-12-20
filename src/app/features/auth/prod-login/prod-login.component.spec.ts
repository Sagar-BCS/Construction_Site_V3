import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { ProdLoginComponent } from './prod-login.component';

describe('ProdLoginComponent', () => {
  let fixture: ComponentFixture<ProdLoginComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProdLoginComponent],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { login: vi.fn(), getErrorMessage: vi.fn(() => 'Error') },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProdLoginComponent);
    await fixture.whenStable();
  });

  it('renders clean email + password login without dev quick-fill credentials', () => {
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Sign in to your workspace');
    expect(text).not.toContain('Development quick-fill');
    expect(text).not.toContain('SuperAdmin');
    expect(text).not.toContain('Dev Mode');
  });
});
