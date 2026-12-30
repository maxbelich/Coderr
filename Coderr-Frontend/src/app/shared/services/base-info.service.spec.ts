import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { BaseInfo } from '../interfaces/base-info.interface';
import { getApiUrl } from '../utils/url';
import { BaseInfoService } from './base-info.service';

describe('BaseInfoService', () => {
  let service: BaseInfoService;
  let httpTesting: HttpTestingController;

  const url = getApiUrl('base-info/');

  const baseInfo: BaseInfo = {
    review_count: 3,
    average_rating: 4.3,
    business_profile_count: 2,
    offer_count: 2,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(BaseInfoService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should request base information using GET', async () => {
    const response = firstValueFrom(service.getBaseInfo());

    const request = httpTesting.expectOne(url);

    expect(request.request.method).toBe('GET');

    request.flush(baseInfo);

    expect(await response).toEqual(baseInfo);
  });

  it('should handle empty platform statistics', async () => {
    const emptyBaseInfo: BaseInfo = {
      review_count: 0,
      average_rating: 0,
      business_profile_count: 0,
      offer_count: 0,
    };

    const response = firstValueFrom(service.getBaseInfo());

    const request = httpTesting.expectOne(url);

    request.flush(emptyBaseInfo);

    expect(await response).toEqual(emptyBaseInfo);
  });

  it('should propagate server errors', async () => {
    const response = firstValueFrom(service.getBaseInfo());

    const request = httpTesting.expectOne(url);

    request.flush(
      { detail: 'Internal server error' },
      { status: 500, statusText: 'Internal Server Error' },
    );

    await expect(response).rejects.toMatchObject({
      status: 500,
    });
  });

  it('should propagate network errors', async () => {
    const response = firstValueFrom(service.getBaseInfo());

    const request = httpTesting.expectOne(url);

    request.error(new ProgressEvent('error'));

    await expect(response).rejects.toBeInstanceOf(HttpErrorResponse);
    await expect(response).rejects.toMatchObject({
      status: 0,
    });
  });
});
