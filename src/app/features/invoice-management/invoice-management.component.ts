import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PrimematerialModule } from '../../core/primematerial.module';
import { GenericGridComponent, GridColumn, GridAction } from '../../shared/components/generic-grid/generic-grid.component';
import { GenerateInvoiceComponent } from './generate-invoice/generate-invoice.component';
import { InvoiceService } from '../../core/services/invoice/invoice.service';
import { StoreService } from '../../core/services/store/store.service';
import { ToastService } from '../../core/services/notification/toast.service';
import { Invoice } from '../../core/models/invoice/invoice.model';
import { MESSAGES } from '../../core/constants/messages.const';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-invoice-management',
  standalone: true,
  imports: [CommonModule, PrimematerialModule, GenericGridComponent, GenerateInvoiceComponent],
  templateUrl: './invoice-management.component.html',
  styleUrl: './invoice-management.component.scss'
})
export class InvoiceManagementComponent implements OnInit {
  private router = inject(Router);
  private invoiceService = inject(InvoiceService);
  private storeService = inject(StoreService);
  private toastService = inject(ToastService);

  messages = MESSAGES;
  invoices = signal<Invoice[]>([]);
  loading = signal(false);
  hasStores = signal(false);
  activeInvoiceId = signal<string | null>(null);
  activeAction = signal<'download' | 'print' | null>(null);

  columns: GridColumn[] = [
    { field: 'invoiceNumber', header: MESSAGES.INVOICE_MANAGEMENT.COLUMNS.INVOICE_NO, sortable: true, width: '140px' },
    { field: 'billingDate', header: MESSAGES.INVOICE_MANAGEMENT.COLUMNS.DATE, type: 'date', sortable: true, width: '120px' },
    { field: 'customerName', header: MESSAGES.INVOICE_MANAGEMENT.COLUMNS.CUSTOMER, sortable: true },
    { field: 'grandTotal', header: MESSAGES.INVOICE_MANAGEMENT.COLUMNS.TOTAL, type: 'currency', sortable: true, width: '130px' },
    { field: 'receivedAmount', header: MESSAGES.INVOICE_MANAGEMENT.COLUMNS.RECEIVED, type: 'currency', sortable: true, width: '130px' },
    { field: 'balanceDue', header: 'Due Amount', type: 'due', sortable: true, width: '130px' }
  ];

  actions: GridAction[] = [
    { id: 'download', label: MESSAGES.INVOICE_MANAGEMENT.ACTIONS.DOWNLOAD, icon: 'pi pi-download', severity: 'success', tooltip: MESSAGES.INVOICE_MANAGEMENT.ACTIONS.DOWNLOAD_TOOLTIP },
    { id: 'print', label: MESSAGES.INVOICE_MANAGEMENT.ACTIONS.PRINT, icon: 'pi pi-print', severity: 'secondary', tooltip: MESSAGES.INVOICE_MANAGEMENT.ACTIONS.PRINT_TOOLTIP },
    { id: 'share', label: MESSAGES.INVOICE_MANAGEMENT.ACTIONS.SHARE, icon: 'pi pi-whatsapp', severity: 'success', tooltip: MESSAGES.INVOICE_MANAGEMENT.ACTIONS.SHARE_TOOLTIP }
  ];

  ngOnInit(): void {
    this.checkStoresAndLoadData();
  }

  checkStoresAndLoadData(): void {
    this.loading.set(true);
    this.storeService.getMyStores().subscribe({
      next: (res) => {
        if (res.succeeded && res.data && res.data.length > 0) {
          this.hasStores.set(true);
        } else {
          this.hasStores.set(false);
        }
        // Proceed to load invoices whether stores exist or not
        this.loadInvoices();
      },
      error: () => {
        this.loading.set(false);
        this.loadInvoices();
      }
    });
  }

  loadInvoices(): void {
    this.loading.set(true);
    this.invoiceService.getAllInvoices().subscribe({
      next: (res) => {
        if (res.succeeded && res.data) {
          this.invoices.set(res.data);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  goToGenerateInvoice(): void {
    this.router.navigate(['/invoice-management/generate']);
  }

  onActionExecuted(event: { id: string; data: Invoice }): void {
    if (event.id === 'print') {
      this.toastService.info(MESSAGES.INVOICE_MANAGEMENT.MESSAGES.PRINT_STARTED, MESSAGES.INVOICE_MANAGEMENT.MESSAGES.PRINT_PREPARING);
      this.activeAction.set('print');
      this.activeInvoiceId.set(event.data.id);
    } else if (event.id === 'download') {
      this.toastService.info(MESSAGES.INVOICE_MANAGEMENT.MESSAGES.DOWNLOAD_STARTED, MESSAGES.INVOICE_MANAGEMENT.MESSAGES.DOWNLOAD_PREPARING);
      this.activeAction.set('download');
      this.activeInvoiceId.set(event.data.id);
    } else if (event.id === 'share') {
      this.shareViaWhatsApp(event.data);
    }
  }

  onActionComplete(success: boolean): void {
    this.activeInvoiceId.set(null);
    this.activeAction.set(null);
  }

  shareViaWhatsApp(invoice: Invoice): void {
    const date = new Date(invoice.billingDate).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });

    const storeName = invoice.storeName || 'our store';
    const baseUrl = environment.apiUrl.replace('/api', '');
    const publicLink = `${baseUrl}/api/public-invoice/${invoice.invoiceShareToken}/pdf`;

    const message = [
      `Dear *${invoice.customerName}*,`,
      ``,
      `Greetings from *${storeName}*.`,
      `Your invoice for the recent purchase is ready.`,
      ``,
      `*Invoice No:* #${invoice.invoiceNumber}`,
      `*Date:* ${date}`,
      `*Total Amount:* Rs.${invoice.grandTotal.toFixed(2)}`,
      ``,
      `View & Download your Invoice:`,
      `${publicLink}`,
      ``,
      `_Powered by CaresPharma_`
    ].join('\n');

    const phone = invoice.customerContact?.replace(/\D/g, '') || '';
    const url = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(url, '_blank');
  }
}
