import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import { errorInterceptor } from '../../shared/interceptors/error.interceptor';
import { AuthService } from '../../shared/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';
import { getApiUrl } from '../../shared/utils/url';
import { GuestLogin } from './guest-login';

describe('GuestLogin', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.removeItem('coderr-session');
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'guest-login', component: GuestLogin }]),
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.removeItem('coderr-session');
    http.verify();
  });

  async function setup(returnUrl = '/') {
    const router = TestBed.inject(Router);
    await router.navigate(['/guest-login'], { queryParams: { returnUrl } });
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(GuestLogin);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const buttons = host.querySelectorAll('button');
    return { fixture, host, buttons, navigate };
  }

  function loginRequest() {
    return http.expectOne({ method: 'POST', url: getApiUrl('login/') });
  }

  it.each([
    { index: 0, username: 'andrey', target: '/offers/42?q=a#reviews', expected: '/offers/42?q=a#reviews' },
    { index: 1, username: 'kevin', target: 'https://example.org', expected: '/' },
  ])('should sign in $username once and redirect safely', async ({ index, username, target, expected }) => {
    const { fixture, buttons, navigate } = await setup(target);
    buttons[index].click();
    fixture.detectChanges();
    const request = loginRequest();
    expect(request.request.body.username).toBe(username);
    expect(buttons[index].textContent).toContain('Anmeldung läuft');
    expect(buttons[1 - index].textContent).not.toContain('Anmeldung läuft');
    buttons[1 - index].click();
    http.expectNone(getApiUrl('login/'));
    expect(navigate).not.toHaveBeenCalled();

    request.flush({ user_id: 7, username, email: 'test@example.org', token: 'test' });
    expect(TestBed.inject(AuthService).session()?.username).toBe(username);
    expect(navigate).toHaveBeenCalledWith(expected, { replaceUrl: true });
  });

  it('should allow a retry and leave server errors to the global toast', async () => {
    const { fixture, host, buttons, navigate } = await setup();
    buttons[0].click();
    loginRequest().flush({}, { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges();
    expect(host.querySelector('[role="alert"]')?.textContent).toContain('Gastzugang');
    buttons[1].click();
    fixture.detectChanges();
    expect(host.querySelector('[role="alert"]')).toBeNull();
    loginRequest().flush({}, { status: 503, statusText: 'Unavailable' });
    fixture.detectChanges();
    expect(TestBed.inject(ToastService).currentToast()?.type).toBe('error');
    expect(host.querySelector('[role="alert"]')).toBeNull();
    expect(host.querySelector('[aria-disabled="true"]')).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('should cancel a pending login when leaving the page', async () => {
    const { fixture, buttons, navigate } = await setup();
    buttons[0].click();
    const request = loginRequest();
    fixture.destroy();
    expect(request.cancelled).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });
});
