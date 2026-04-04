import {
    Component, OnInit, OnDestroy, signal, inject,
    ViewChild, ElementRef, AfterViewChecked, Output, EventEmitter
} from '@angular/core';
import { CommonModule }   from '@angular/common';
import { FormsModule }    from '@angular/forms';
import { Subject }        from 'rxjs';
import { takeUntil }      from 'rxjs/operators';
import { HubConnectionState } from '@microsoft/signalr';

import { ChatSupportService } from '../../../../core/services/chat-support/chat-support.service';
import { ChatMessage, TenantInfo } from '../../../../core/models/chat-support';
import { AuthService }   from '../../../../core/services/auth.service';
import { MESSAGES }      from '../../../../core/constants/messages.const';

export interface AdminChatThread {
    tenant:   TenantInfo;
    messages: AdminThreadMessage[];
    unread:   number;
}

export interface AdminThreadMessage {
    text:     string;
    sender:   'tenant' | 'admin';
    time:     Date;
}

@Component({
    selector: 'app-admin-chat-panel',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './admin-chat-panel.component.html',
    styles: [`
        :host { 
            display: flex; 
            flex-direction: column;
            height: 100%; 
            width: 100%;
            overflow: hidden;
        }
    `],
    styleUrls: ['./admin-chat-panel.component.scss']
})
export class AdminChatPanelComponent implements OnInit, OnDestroy, AfterViewChecked {
    @ViewChild('chatThread') private threadRef!: ElementRef<HTMLDivElement>;
    @Output() close = new EventEmitter<void>();

    private readonly chatService = inject(ChatSupportService);
    private readonly authService = inject(AuthService);
    private readonly destroy$    = new Subject<void>();

    readonly msg = MESSAGES.SUPPORT_CHAT;

    threads         = signal<AdminChatThread[]>([]);
    selectedThread  = signal<AdminChatThread | null>(null);
    replyText       = '';
    isConnected     = false;

    ngOnInit(): void { this.initConnection(); }

    ngAfterViewChecked(): void { this.scrollToBottom(); }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
        this.chatService.disconnect();
    }

    selectThread(thread: AdminChatThread): void {
        thread.unread = 0;
        this.selectedThread.set(thread);
    }

    backToList(): void {
        this.selectedThread.set(null);
    }

    getInitials(storeName: string): string {
        return storeName
            .split(' ')
            .map(w => w[0] ?? '')
            .slice(0, 2)
            .join('')
            .toUpperCase();
    }

    getAvatarColor(storeName: string): string {
        const colors = [
            '#00BCD4', '#10B981', '#6366F1', '#F59E0B',
            '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6'
        ];
        let hash = 0;
        for (const ch of storeName) hash = (hash * 31 + ch.charCodeAt(0)) & 0xff;
        return colors[hash % colors.length];
    }

    async sendReply(): Promise<void> {
        const text    = this.replyText.trim();
        const thread  = this.selectedThread();
        if (!text || !thread) return;

        await this.chatService.sendReplyToTenant(thread.tenant.connectionId, text);

        this.threads.update(list =>
            list.map(t => t.tenant.connectionId === thread.tenant.connectionId
                ? { ...t, messages: [...t.messages, { text, sender: 'admin', time: new Date() }] }
                : t
            )
        );
        this.selectedThread.set(
            this.threads().find(t => t.tenant.connectionId === thread.tenant.connectionId) ?? null
        );
        this.replyText = '';
    }

    private async initConnection(): Promise<void> {
        await this.chatService.connect('', '');

        this.chatService.connectionState$
            .pipe(takeUntil(this.destroy$))
            .subscribe(s => this.isConnected = s === HubConnectionState.Connected);

        const active = await this.chatService.getActiveTenants();
        this.threads.set(active.map(t => ({ tenant: t, messages: [], unread: 0 })));

        this.chatService.tenantConnected$
            .pipe(takeUntil(this.destroy$))
            .subscribe(info => {
                if (!this.threads().find(t => t.tenant.connectionId === info.connectionId)) {
                    this.threads.update(list => [...list, { tenant: info, messages: [], unread: 0 }]);
                }
            });

        this.chatService.tenantDisconnected$
            .pipe(takeUntil(this.destroy$))
            .subscribe(({ connectionId }) => {
                this.threads.update(list => list.filter(t => t.tenant.connectionId !== connectionId));
                if (this.selectedThread()?.tenant.connectionId === connectionId) {
                    this.selectedThread.set(null);
                }
            });

        this.chatService.messageReceived$
            .pipe(takeUntil(this.destroy$))
            .subscribe((chatMsg: ChatMessage) => {
                this.threads.update(list => {
                    let thread = list.find(t => t.tenant.connectionId === chatMsg.connectionId);
                    if (!thread) {
                        thread = {
                            tenant:   { connectionId: chatMsg.connectionId, storeName: chatMsg.storeName, tenantId: chatMsg.tenantId },
                            messages: [],
                            unread:   0
                        };
                        list = [...list, thread];
                    }
                    return list.map(t => t.tenant.connectionId === chatMsg.connectionId
                        ? {
                            ...t,
                            messages: [...t.messages, { text: chatMsg.message, sender: 'tenant', time: new Date(chatMsg.sentAt) }],
                            unread:   this.selectedThread()?.tenant.connectionId === chatMsg.connectionId ? 0 : t.unread + 1
                        }
                        : t
                    );
                });
                const sel = this.selectedThread();
                if (sel?.tenant.connectionId === chatMsg.connectionId) {
                    this.selectedThread.set(
                        this.threads().find(t => t.tenant.connectionId === chatMsg.connectionId) ?? null
                    );
                }
            });
    }

    private scrollToBottom(): void {
        try {
            const el = this.threadRef?.nativeElement;
            if (el) el.scrollTop = el.scrollHeight;
        } catch { /* safe */ }
    }
}
