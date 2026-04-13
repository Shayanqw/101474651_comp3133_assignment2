import { Injectable } from '@angular/core';
import axios from 'axios';
import { Observable, catchError, from, map, of } from 'rxjs';
import { environment } from '../../environments/environment';

/**
 * Optional REST call via Axios (assignment mentions Axios alongside GraphQL).
 * Uses the backend `/health` endpoint.
 */
@Injectable({
  providedIn: 'root',
})
export class ApiHealthService {
  ping(): Observable<boolean> {
    const url = `${environment.apiBaseUrl.replace(/\/$/, '')}/health`;
    return from(axios.get<{ ok?: boolean }>(url, { timeout: 4000 })).pipe(
      map((res) => res.data?.ok === true),
      catchError(() => of(false))
    );
  }
}
