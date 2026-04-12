import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { BookDemoRequest, DemoRequestResponse } from '../../models/demo-request.model';
import { Result } from '../../models/result.model';

@Injectable({
  providedIn: 'root'
})
export class DemoRequestService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/demo-request`;

  bookDemo(request: BookDemoRequest): Observable<Result<DemoRequestResponse>> {
    return this.http.post<Result<DemoRequestResponse>>(`${this.apiUrl}/submit`, request);
  }

  getAllDemoRequests(): Observable<Result<DemoRequestResponse[]>> {
    return this.http.get<Result<DemoRequestResponse[]>>(`${this.apiUrl}/list`);
  }
}
