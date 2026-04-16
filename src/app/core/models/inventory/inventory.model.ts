export interface InventoryItem {
  id: string;
  medicineName: string;
  batchNo: string;
  category: string;
  stockQty: number;
  price: number;
  purchasePrice: number;
  sellingPrice: number;
  expiryDate: string;
  manufacturer?: string;
  rackNo?: string;
}

export interface CatalogMedicine {
  id: string;
  name: string;
  composition: string;
  manufacturer?: string;
  category?: string;
  description?: string;
  unit?: string;
  hsnCode?: string;
  gstPercent?: number;
}

export interface AddMedicineRequest {
  name: string;
  composition: string;
  manufacturer?: string;
  category?: string;
  description?: string;
}

export interface PaginatedResult<T> {
  data: T[];
  succeeded: boolean;
  messages: string[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}
