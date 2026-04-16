import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../api.service';
import { Result, PurchaseOrder, CreatePurchaseOrderRequest, PaginatedResult, GridRequest, ReceivePurchaseOrderRequest } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class PurchasesService {
  private api = inject(ApiService);
  private readonly endpoint = 'inventory-management/purchase-order';

  /**
   * Fetches purchase orders with pagination and search.
   */
  getPurchases(request: GridRequest, storeId?: string): Observable<PaginatedResult<PurchaseOrder>> {
    let url = `${this.endpoint}/list?pageNumber=${request.pageNumber}&pageSize=${request.pageSize}`;
    
    if (storeId) {
      url += `&storeId=${storeId}`;
    }
    
    if (request.searchTerm) {
      url += `&searchTerm=${encodeURIComponent(request.searchTerm)}`;
    }
    return this.api.get<PaginatedResult<PurchaseOrder>>(url);
  }

  createPurchaseOrder(request: CreatePurchaseOrderRequest): Observable<Result<string>> {
    return this.api.post<Result<string>>(`${this.endpoint}/create`, request);
  }

  receivePurchaseOrder(request: ReceivePurchaseOrderRequest): Observable<Result<string>> {
    return this.api.post<Result<string>>(`${this.endpoint}/receive`, request);
  }
}
