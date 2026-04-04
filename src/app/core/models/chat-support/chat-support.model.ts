export interface ChatMessage {
  connectionId: string;
  storeName:    string;
  tenantId:     string;
  message:      string;
  sentAt:       Date;
}

export interface AdminReply {
  message: string;
  sentAt:  Date;
}

export interface TenantInfo {
  connectionId: string;
  storeName:    string;
  tenantId:     string;
}
