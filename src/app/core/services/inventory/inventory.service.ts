import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CatalogMedicine, InventoryItem, AddMedicineRequest, PaginatedResult, GridRequest } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getInventory(request: GridRequest, storeId?: string): Observable<PaginatedResult<InventoryItem>> {
    let url = `${this.apiUrl}/inventory-management/list?pageNumber=${request.pageNumber}&pageSize=${request.pageSize}`;
    if (request.searchTerm) {
      url += `&searchTerm=${encodeURIComponent(request.searchTerm)}`;
    }
    if (storeId && storeId !== 'all') {
      url += `&storeId=${storeId}`;
    }
    return this.http.get<PaginatedResult<InventoryItem>>(url);
  }

  getMedicines(request: GridRequest): Observable<PaginatedResult<CatalogMedicine>> {
    let url = `${this.apiUrl}/inventory-management/medicine/list?pageNumber=${request.pageNumber}&pageSize=${request.pageSize}`;
    if (request.searchTerm) {
      url += `&searchTerm=${encodeURIComponent(request.searchTerm)}`;
    }
    return this.http.get<PaginatedResult<CatalogMedicine>>(url);
  }

  addMedicine(request: AddMedicineRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/inventory-management/medicine/add`, request);
  }

  deleteItem(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/InventoryManagement/inventory/${id}`);
  }
}
