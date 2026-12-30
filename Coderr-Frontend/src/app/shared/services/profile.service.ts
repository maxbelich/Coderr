import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import type { Profile } from '../interfaces/profile.interface';
import { getApiUrl } from '../utils/url';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly http = inject(HttpClient);

  getProfile(userId: number): Observable<Profile> {
    return this.http.get<Profile>(getApiUrl(`profile/${userId}/`));
  }
}
