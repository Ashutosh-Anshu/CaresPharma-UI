export const PURCHASE_ORDER_STATUS = {
  PENDING: 'Pending',
  PARTIALLY_RECEIVED: 'PartiallyReceived',
  RECEIVED: 'Received',
  CANCELLED: 'Cancelled'
} as const;

export type PurchaseOrderStatus = typeof PURCHASE_ORDER_STATUS[keyof typeof PURCHASE_ORDER_STATUS];
