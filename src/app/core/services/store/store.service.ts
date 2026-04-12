import { inject, Injectable } from '@angular/core';
import { Observable, Subject, tap } from 'rxjs';
import { ApiService } from '../api.service';
import { Result } from '../../models';
import { Store, AddStoreRequest } from '../../models/store/store.model';

@Injectable({
  providedIn: 'root'
})
export class StoreService {
  private api = inject(ApiService);
  private readonly basePath = 'store';

  // Subject to notify components (like Sidebar) of realtime store additions
  public storeUpdated$ = new Subject<void>();

  addStore(request: AddStoreRequest): Observable<Result<Store>> {
    return this.api.post<Result<Store>>(`${this.basePath}/add`, request).pipe(
      tap((res) => {
        if (res.succeeded) {
          this.storeUpdated$.next();
        }
      })
    );
  }

  getMyStores(): Observable<Result<Store[]>> {
    return this.api.get<Result<Store[]>>(`${this.basePath}/my-stores`);
  }
}
