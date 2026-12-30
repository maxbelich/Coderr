import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import type { Profile } from '../interfaces/profile.interface';
import { getApiUrl } from '../utils/url';
import { ProfileService } from './profile.service';

describe('ProfileService', () => {
  let service: ProfileService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(ProfileService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('should fetch the requested profile including its role', async () => {
    const profile: Profile = {
      user: 7,
      username: 'studio',
      first_name: '',
      last_name: '',
      file: null,
      location: '',
      tel: '',
      description: '',
      working_hours: '',
      type: 'business',
      email: 'studio@example.com',
      created_at: '2026-12-30T10:00:00Z',
    };

    const result = firstValueFrom(service.getProfile(7));
    http.expectOne({ method: 'GET', url: getApiUrl('profile/7/') }).flush(profile);

    await expect(result).resolves.toEqual(profile);
  });

  it('should propagate a missing profile instead of returning a fallback role', async () => {
    const result = firstValueFrom(service.getProfile(42));
    http.expectOne(getApiUrl('profile/42/')).flush(
      { detail: 'Not found.' },
      { status: 404, statusText: 'Not Found' },
    );

    await expect(result).rejects.toMatchObject({ status: 404 });
  });
});
