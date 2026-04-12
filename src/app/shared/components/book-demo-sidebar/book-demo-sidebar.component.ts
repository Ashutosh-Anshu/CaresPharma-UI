import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { PrimematerialModule } from '../../../core/primematerial.module';
import { DemoRequestService } from '../../../core/services/demo-request/demo-request.service';
import { FormHelpers } from '../../../core/helpers/form-helpers';
import { MessageService } from 'primeng/api';
import { MESSAGES } from '../../../core/constants/messages.const';
import { FormErrorComponent } from '../form-error/form-error.component';

@Component({
  selector: 'app-book-demo-sidebar',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PrimematerialModule, FormErrorComponent],
  templateUrl: './book-demo-sidebar.component.html',
  styleUrl: './book-demo-sidebar.component.scss'
})
export class BookDemoSidebarComponent {
  @Input() visible: boolean = false;
  @Output() visibleChange = new EventEmitter<boolean>();

  private fb = inject(FormBuilder);
  private demoService = inject(DemoRequestService);
  private messageService = inject(MessageService);
  
  public loading = false;
  public demoRequestFormData: FormGroup;

  constructor() {
    this.demoRequestFormData = this.fb.group({
      requestorName: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9\s\-]{7,20}$/)]],
      pharmacyName: ['', [Validators.maxLength(150)]],
      notes: ['', [Validators.maxLength(1000)]]
    });
  }

  onHide() {
    this.visible = false;
    this.visibleChange.emit(this.visible);
    this.demoRequestFormData.reset();
    
    // Safety fallback to prevent PrimeNG mobile scroll-block bugs
    if (typeof document !== 'undefined') {
      document.body.classList.remove('p-overflow-hidden');
    }
  }

  bookDemo() {
    if (this.demoRequestFormData.invalid) {
      this.demoRequestFormData.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.demoService.bookDemo(this.demoRequestFormData.value).subscribe({
      next: (res) => {
        if (res.succeeded) {
          this.messageService.add({ 
            severity: 'success', 
            summary: MESSAGES.BOOK_DEMO.SUCCESS_SUMMARY, 
            detail: res.messages[0] || MESSAGES.BOOK_DEMO.DEFAULT_SUCCESS_DETAIL 
          });
          this.onHide();
        } else {
          this.messageService.add({ 
            severity: 'error', 
            summary: MESSAGES.BOOK_DEMO.ERROR_SUMMARY, 
            detail: res.messages[0] || MESSAGES.BOOK_DEMO.DEFAULT_ERROR_DETAIL 
          });
        }
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ 
          severity: 'error', 
          summary: MESSAGES.BOOK_DEMO.ERROR_SUMMARY, 
          detail: MESSAGES.BOOK_DEMO.CONNECTION_ERROR_DETAIL 
        });
        this.loading = false;
      }
    });
  }
}
