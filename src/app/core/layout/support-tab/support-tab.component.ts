import { Component, OnInit, OnDestroy, HostListener, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ThemeService } from '../../services/theme.service';
import { trigger, transition, style, animate, state } from '@angular/animations';

@Component({
    selector: 'app-support-tab',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './support-tab.component.html',
    styleUrls: ['./support-tab.component.scss'],
    animations: [
        trigger('slideInOut', [
            transition(':enter', [
                style({ transform: 'translateX(100%)', opacity: 0 }),
                animate('300ms cubic-bezier(0.4, 0, 0.2, 1)', style({ transform: 'translateX(0)', opacity: 1 }))
            ]),
            transition(':leave', [
                animate('250ms cubic-bezier(0.4, 0, 0.2, 1)', style({ transform: 'translateX(100%)', opacity: 0 }))
            ])
        ]),
        trigger('fadeVertical', [
            transition(':enter', [
                style({ opacity: 0, transform: 'translateY(10px)' }),
                animate('200ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
            ])
        ])
    ]
})
export class SupportTabComponent implements OnInit, OnDestroy {
    private themeService = inject(ThemeService);
    
    showChat = signal(false);
    messages = signal<{ text: string, sender: 'user' | 'bot', time: Date }[]>([
        { text: 'Hi! How can we help you today?', sender: 'bot', time: new Date() }
    ]);
    newMessage = '';
    
    // Dragging state
    isDragging = false;
    y = 300; // default top position
    startY = 0;
    startTop = 0;
    hasDragged = false;
    dragThreshold = 5;

    ngOnInit() {
        // Initial y position adjusted for mobile
        if (window.innerWidth <= 991) {
            this.y = window.innerHeight - 100;
        }
    }

    ngOnDestroy() {}

    toggleChat() {
        if (!this.hasDragged) {
            this.showChat.update(v => !v);
        }
    }

    sendMessage() {
        if (this.newMessage.trim()) {
            this.messages.update(msgs => [...msgs, {
                text: this.newMessage,
                sender: 'user',
                time: new Date()
            }]);
            
            const reply = this.newMessage;
            this.newMessage = '';
            
            // Auto-reply
            setTimeout(() => {
                this.messages.update(msgs => [...msgs, {
                    text: `Thanks for your message: "${reply}". A support agent will connect with you shortly.`,
                    sender: 'bot',
                    time: new Date()
                }]);
            }, 1000);
        }
    }

    isDarkMode() {
        return this.themeService.isDarkMode();
    }

    // --- Drag Logic ---
    @HostListener('mousedown', ['$event'])
    onMouseDown(event: MouseEvent) {
        if (this.showChat()) return;
        this.startDragging(event.clientY);
    }

    @HostListener('document:mousemove', ['$event'])
    onMouseMove(event: MouseEvent) {
        if (this.isDragging) {
            this.drag(event.clientY);
        }
    }

    @HostListener('document:mouseup')
    onMouseUp() {
        this.stopDragging();
    }

    // Touch Support
    @HostListener('touchstart', ['$event'])
    onTouchStart(event: TouchEvent) {
        if (this.showChat()) return;
        this.startDragging(event.touches[0].clientY);
    }

    @HostListener('document:touchmove', ['$event'])
    onTouchMove(event: TouchEvent) {
        if (this.isDragging) {
            this.drag(event.touches[0].clientY);
            if (event.cancelable) event.preventDefault();
        }
    }

    @HostListener('document:touchend')
    onTouchEnd() {
        this.stopDragging();
    }

    private startDragging(clientY: number) {
        this.isDragging = true;
        this.startY = clientY;
        this.startTop = this.y;
        this.hasDragged = false;
    }

    private drag(clientY: number) {
        if (!this.isDragging) return;
        
        const deltaY = clientY - this.startY;
        if (Math.abs(deltaY) > this.dragThreshold) {
            this.hasDragged = true;
        }

        const maxY = window.innerHeight - 100;
        this.y = Math.max(80, Math.min(maxY, this.startTop + deltaY));
    }

    private stopDragging() {
        this.isDragging = false;
        // Small delay to allow click event to detect hasDragged correctly if needed
        setTimeout(() => {
            if (!this.isDragging) {
                // Keep hasDragged true for a tiny bit to prevent accidental toggle
            }
        }, 50);
    }
}