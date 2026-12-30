import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { BaseInfo } from '../interfaces/base-info.interface';
import { getApiUrl } from '../utils/url';

@Injectable({
  providedIn: 'root',
})
export class BaseInfoService {
  private readonly http = inject(HttpClient);

  getBaseInfo(): Observable<BaseInfo> {
    return this.http.get<BaseInfo>(getApiUrl('base-info/'));
  }
}
