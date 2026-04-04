import {
    Component, OnInit, OnDestroy, HostListener,
    signal, inject, ViewChild, ElementRef, AfterViewChecked
} from '@angular/core';
import { CommonModule }   from '@angular/common';
import { FormsModule }    from '@angular/forms';
import { Subject }        from 'rxjs';
import { takeUntil }      from 'rxjs/operators';
import { trigger, transition, style, animate } from '@angular/animations';
import { HubConnectionState } from '@microsoft/signalr';

import { ThemeService }        from '../../services/theme.service';
import { ChatSupportService }   from '../../services/chat-support/chat-support.service';
import { AuthService }         from '../../services/auth.service';
import { StoreService }        from '../../services/store/store.service';
import { MESSAGES }            from '../../constants/messages.const';
import { AdminReply, ChatMessage } from '../../models/chat-support';
import { AdminChatPanelComponent } from '../../../features/dashboard/super-admin/chat-panel/admin-chat-panel.component';

export interface ChatBubble {
    text:   string;
    sender: 'user' | 'bot';
    time:   Date;
}

@Component({
    selector: 'app-support-tab',
    standalone: true,
    imports: [CommonModule, FormsModule, AdminChatPanelComponent],
    templateUrl: './support-tab.component.html',
    styleUrls: ['./support-tab.component.scss'],
    animations: [
        trigger('slideInOut', [
            transition(':enter', [
                style({ transform: 'translateX(100%)', opacity: 0 }),
                animate('300ms cubic-bezier(0.4,0,0.2,1)', style({ transform: 'translateX(0)', opacity: 1 }))
            ]),
            transition(':leave', [
                animate('250ms cubic-bezier(0.4,0,0.2,1)', style({ transform: 'translateX(100%)', opacity: 0 }))
            ])
        ])
    ]
})
export class SupportTabComponent implements OnInit, OnDestroy, AfterViewChecked {
    @ViewChild('chatBody') private chatBodyRef!: ElementRef<HTMLDivElement>;

    private readonly themeService = inject(ThemeService);
    private readonly chatService  = inject(ChatSupportService);
    private readonly authService  = inject(AuthService);
    private readonly storeService = inject(StoreService);
    private readonly destroy$     = new Subject<void>();

    readonly messages$ = MESSAGES;

    showChat    = signal(false);
    unreadCount = signal(0);
    messages    = signal<ChatBubble[]>([
        { text: MESSAGES.SUPPORT_CHAT.WELCOME_MESSAGE, sender: 'bot', time: new Date() }
    ]);
    newMessage = '';
    isConnected = false;
    isSuperAdmin = signal(false);

    // Drag state
    isDragging    = false;
    y             = 300;
    startY        = 0;
    startTop      = 0;
    hasDragged    = false;
    dragThreshold = 5;

    private storeName = '';

    // ── Lifecycle ─────────────────────────────────────────────────────────
    ngOnInit(): void {
        if (window.innerWidth <= 991) this.y = window.innerHeight - 100;
        this.initSignalR();
    }

    ngAfterViewChecked(): void {
        this.scrollToBottom();
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
        this.chatService.disconnect();
    }

    // ── Chat actions ──────────────────────────────────────────────────────
    toggleChat(): void {
        if (!this.hasDragged) {
            this.showChat.update(v => !v);
            if (this.showChat()) this.unreadCount.set(0);
        }
    }

    async sendMessage(): Promise<void> {
        const text = this.newMessage.trim();
        if (!text) return;

        this.messages.update(m => [...m, { text, sender: 'user', time: new Date() }]);
        this.newMessage = '';

        if (this.isConnected) {
            await this.chatService.sendMessageToAdmin(text);
        }
    }

    isDarkMode(): boolean { return this.themeService.isDarkMode(); }

    // ── SignalR ───────────────────────────────────────────────────────────
    private async initSignalR(): Promise<void> {
        if (!this.authService.isLoggedIn()) return;

        const role = this.authService.getRole()?.toLowerCase();
        this.isSuperAdmin.set(role === 'superadmin');

        if (this.isSuperAdmin()) {
            // Background listener for notifications
            this.chatService.messageReceived$
                .pipe(takeUntil(this.destroy$))
                .subscribe(() => {
                    if (!this.showChat()) {
                        this.unreadCount.update(c => c + 1);
                    }
                });

            await this.chatService.connect('', '');
        } else {
            // Fetch store name first then connect
            this.storeService.getMyStores()
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: async (res) => {
                        this.storeName = res?.data?.[0]?.name ?? 'CaresPharma Owner';
                        const tenantId = this.authService.getUser()?.tenantId ?? '';
                        await this.chatService.connect(this.storeName, tenantId);
                    },
                    error: async () => {
                        this.storeName = 'CaresPharma Owner';
                        const tenantId = this.authService.getUser()?.tenantId ?? '';
                        await this.chatService.connect(this.storeName, tenantId);
                    }
                });

            this.chatService.replyReceived$
                .pipe(takeUntil(this.destroy$))
                .subscribe(reply => {
                    this.messages.update(m => [
                        ...m,
                        { text: reply.message, sender: 'bot', time: new Date(reply.sentAt) }
                    ]);
                });
        }

        this.chatService.connectionState$
            .pipe(takeUntil(this.destroy$))
            .subscribe(state => {
                this.isConnected = state === HubConnectionState.Connected;
            });
    }

    private scrollToBottom(): void {
        try {
            const el = this.chatBodyRef?.nativeElement;
            if (el) el.scrollTop = el.scrollHeight;
        } catch { /* safe */ }
    }

    // ── Drag ──────────────────────────────────────────────────────────────
    @HostListener('mousedown', ['$event'])
    onMouseDown(e: MouseEvent)    { if (!this.showChat()) this.startDragging(e.clientY); }
    @HostListener('document:mousemove', ['$event'])
    onMouseMove(e: MouseEvent)    { if (this.isDragging) this.drag(e.clientY); }
    @HostListener('document:mouseup')
    onMouseUp()                   { this.stopDragging(); }
    @HostListener('touchstart', ['$event'])
    onTouchStart(e: TouchEvent)   { if (!this.showChat()) this.startDragging(e.touches[0].clientY); }
    @HostListener('document:touchmove', ['$event'])
    onTouchMove(e: TouchEvent)    { if (this.isDragging) { this.drag(e.touches[0].clientY); if (e.cancelable) e.preventDefault(); } }
    @HostListener('document:touchend')
    onTouchEnd()                  { this.stopDragging(); }

    private startDragging(clientY: number): void {
        this.isDragging = true; this.startY = clientY;
        this.startTop = this.y; this.hasDragged = false;
    }
    private drag(clientY: number): void {
        if (!this.isDragging) return;
        const delta = clientY - this.startY;
        if (Math.abs(delta) > this.dragThreshold) this.hasDragged = true;
        this.y = Math.max(80, Math.min(window.innerHeight - 100, this.startTop + delta));
    }
    private stopDragging(): void { this.isDragging = false; }
}