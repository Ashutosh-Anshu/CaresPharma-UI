import { Injectable, inject, OnDestroy } from '@angular/core';
import { Subject, BehaviorSubject } from 'rxjs';
import * as signalR from '@microsoft/signalr';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../auth.service';
import { CHAT_HUB_EVENTS } from '../../constants';
import { ChatMessage, AdminReply, TenantInfo } from '../../models/chat-support';

@Injectable({ providedIn: 'root' })
export class ChatSupportService implements OnDestroy {
  private readonly authService = inject(AuthService);
  private connection: signalR.HubConnection | null = null;

  readonly messageReceived$   = new Subject<ChatMessage>();
  readonly replyReceived$     = new Subject<AdminReply>();
  readonly tenantConnected$   = new Subject<TenantInfo>();
  readonly tenantDisconnected$ = new Subject<{ connectionId: string }>();
  readonly connectionState$    = new BehaviorSubject<signalR.HubConnectionState>(
    signalR.HubConnectionState.Disconnected
  );

  async connect(storeName = '', tenantId = ''): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) return;

    const token = this.authService.getAccessToken() ?? '';

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(
        `${environment.signalRHubUrl}?storeName=${encodeURIComponent(storeName)}&tenantId=${encodeURIComponent(tenantId)}`,
        { accessTokenFactory: () => token }
      )
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    this.registerEvents();

    await this.connection.start();
    this.connectionState$.next(this.connection.state);
  }

  async disconnect(): Promise<void> {
    await this.connection?.stop();
    this.connectionState$.next(signalR.HubConnectionState.Disconnected);
  }

  async sendMessageToAdmin(message: string): Promise<void> {
    await this.connection?.invoke(CHAT_HUB_EVENTS.SEND_MESSAGE_TO_ADMIN, message);
  }

  async sendReplyToTenant(tenantConnectionId: string, message: string): Promise<void> {
    await this.connection?.invoke(CHAT_HUB_EVENTS.SEND_REPLY_TO_TENANT, tenantConnectionId, message);
  }

  async getActiveTenants(): Promise<TenantInfo[]> {
    return await this.connection?.invoke<TenantInfo[]>(CHAT_HUB_EVENTS.GET_ACTIVE_TENANTS) ?? [];
  }

  private registerEvents(): void {
    if (!this.connection) return;

    this.connection.on(CHAT_HUB_EVENTS.RECEIVE_MESSAGE, (msg: ChatMessage) =>
      this.messageReceived$.next({ ...msg, sentAt: new Date(msg.sentAt) })
    );

    this.connection.on(CHAT_HUB_EVENTS.RECEIVE_REPLY, (reply: AdminReply) =>
      this.replyReceived$.next({ ...reply, sentAt: new Date(reply.sentAt) })
    );

    this.connection.on(CHAT_HUB_EVENTS.TENANT_CONNECTED, (info: TenantInfo) =>
      this.tenantConnected$.next(info)
    );

    this.connection.on(CHAT_HUB_EVENTS.TENANT_DISCONNECTED, (info: { connectionId: string }) =>
      this.tenantDisconnected$.next(info)
    );

    this.connection.onreconnected(() =>
      this.connectionState$.next(signalR.HubConnectionState.Connected)
    );

    this.connection.onclose(() =>
      this.connectionState$.next(signalR.HubConnectionState.Disconnected)
    );
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
