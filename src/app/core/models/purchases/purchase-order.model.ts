export interface PurchaseOrder {
  id: string;
  orderNumber: string;
  supplierName: string;
  orderDate: string;
  status: string;
  items?: PurchaseOrderItem[];
}

export interface PurchaseOrderItem {
  id: string;
  medicineName: string;
  orderedQuantity: number;
  receivedQuantity: number;
}

export interface CreatePurchaseOrderRequest {
  storeId: string;
  supplierName: string;
  items: Array<{
    medicineId: string;
    quantity: number;
  }>;
}
export interface ReceivePurchaseOrderRequest {
  purchaseOrderId: string;
  receivedItems: ReceiveItemRequest[];
}

export interface ReceiveItemRequest {
  purchaseOrderItemId: string;
  receivedQuantity: number;
  batchNo: string;
  expiryDate: string;
  purchasePrice: number;
  sellingPrice: number;
  rackNo?: string;
}
