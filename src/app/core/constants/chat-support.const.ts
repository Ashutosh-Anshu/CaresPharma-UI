export const CHAT_HUB_EVENTS = {
  SEND_MESSAGE_TO_ADMIN:  'SendMessageToAdmin',
  SEND_REPLY_TO_TENANT:   'SendReplyToTenant',
  GET_ACTIVE_TENANTS:     'GetActiveTenants',

  RECEIVE_MESSAGE:        'ReceiveMessage',
  RECEIVE_REPLY:          'ReceiveReply',
  TENANT_CONNECTED:       'TenantConnected',
  TENANT_DISCONNECTED:    'TenantDisconnected',
} as const;
