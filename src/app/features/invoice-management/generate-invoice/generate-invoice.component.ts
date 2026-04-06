import { Component, OnInit, inject, signal, computed, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Input, Output, EventEmitter } from '@angular/core';
import { PrimematerialModule } from '../../../core/primematerial.module';
import { InvoiceService } from '../../../core/services/invoice/invoice.service';
import { StoreService } from '../../../core/services/store/store.service';
import { ToastService } from '../../../core/services/notification/toast.service';
import { BillingStatus, GenerateInvoiceRequest, Invoice, PaymentMode } from '../../../core/models/invoice/invoice.model';
import { NumberToWordsUtil } from '../../../core/utils/number-to-words.util';
import { Store } from '../../../core/models/store/store.model';
import { MESSAGES } from '../../../core/constants/messages.const';
import { environment } from '../../../../environments/environment';

interface CartItem {
  name: string;
  hsnCode: string;
  rate: number;
  discountPercent: number;
  quantity: number;
  taxPercent: number;
}

@Component({
  selector: 'app-generate-invoice',
  standalone: true,
  imports: [CommonModule, FormsModule, PrimematerialModule],
  templateUrl: './generate-invoice.component.html',
  styleUrl: './generate-invoice.component.scss'
})
export class GenerateInvoiceComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private invoiceService = inject(InvoiceService);
  private storeService = inject(StoreService);
  private toastService = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);
  messages = MESSAGES;

  @Input() inputInvoiceId?: string;
  @Input() silentDownload: boolean = false;
  @Input() silentPrint: boolean = false;
  @Output() onDownloadComplete = new EventEmitter<boolean>();

  isViewMode = signal(false);
  isPrintMode = signal(false);
  isDownloadMode = signal(false);
  saving = signal(false);
  existingInvoice = signal<Invoice | null>(null);
  stores = signal<Store[]>([]);
  now = new Date();
  private cachedStore = signal<Store | null>(null);
  private storesLoaded = signal(false);

  // Store selection
  selectedStoreId = signal('');
  selectedStore = computed(() => this.stores().find(s => s.id === this.selectedStoreId()));

  // Customer
  customerName = signal('');
  customerContact = signal('');
  paymentMode = signal<string>('Cash');
  transactionId = signal('');

  // Quick Entry
  newItem: CartItem = {
    name: '',
    hsnCode: '',
    rate: 0,
    discountPercent: 0,
    quantity: 1,
    taxPercent: 12
  };

  cart = signal<CartItem[]>([]);

  paymentModes = [
    { label: 'Cash', value: 'Cash' },
    { label: 'UPI', value: 'UPI' },
    { label: 'Card', value: 'Card' },
    { label: 'Net Banking', value: 'NetBanking' }
  ];

  // Computed
  subTotal = computed(() =>
    this.cart().reduce((acc, item) => acc + (item.rate * item.quantity), 0)
  );

  discountTotal = computed(() =>
    this.cart().reduce((acc, item) => {
      const base = item.rate * item.quantity;
      return acc + (base * item.discountPercent / 100);
    }, 0)
  );

  taxableValue = computed(() => this.subTotal() - this.discountTotal());

  cgstPercent = signal(2.5);
  sgstPercent = signal(2.5);

  taxTotal = computed(() => {
    const cgst = (this.taxableValue() * this.cgstPercent()) / 100;
    const sgst = (this.taxableValue() * this.sgstPercent()) / 100;
    return +(cgst + sgst).toFixed(2);
  });

  cgstAmount = computed(() => +(this.taxableValue() * this.cgstPercent() / 100).toFixed(2));
  sgstAmount = computed(() => +(this.taxableValue() * this.sgstPercent() / 100).toFixed(2));

  roundOff = computed(() => {
    const actualTotal = this.taxableValue() + this.taxTotal();
    const roundedTotal = Math.round(actualTotal);
    return +(roundedTotal - actualTotal).toFixed(2);
  });

  grandTotal = computed(() => Math.round(this.taxableValue() + this.taxTotal()));

  totalQuantity = computed(() => this.cart().reduce((acc, item) => acc + item.quantity, 0));

  amountInWords = computed(() => NumberToWordsUtil.convertToWords(this.grandTotal()));

  receivedAmount = signal(0);

  balanceDue = computed(() => {
    return +(this.grandTotal() - this.receivedAmount()).toFixed(2);
  });

  ngOnInit(): void {
    this.loadStores();

    const invoiceId = this.inputInvoiceId || this.route.snapshot.queryParamMap.get('invoiceId');
    const mode = this.silentDownload ? 'download' : this.route.snapshot.queryParamMap.get('mode');

    if (invoiceId) {
      this.isViewMode.set(true);
      this.isPrintMode.set(mode === 'print');
      this.isDownloadMode.set(mode === 'download');
      this.loadInvoice(invoiceId);
    }
  }

  loadStores(): void {
    this.storeService.getMyStores().subscribe({
      next: (res) => {
        if (res.succeeded && res.data && res.data.length > 0) {
          this.stores.set(res.data);
          this.storesLoaded.set(true);
          if (!this.isViewMode()) {
            this.selectedStoreId.set(res.data[0].id);
          }
          if (this.selectedStoreId()) {
            const store = res.data.find(s => s.id === this.selectedStoreId());
            if (store) {
              this.cachedStore.set(store);
            }
          }
        } else {
          this.storesLoaded.set(true);
        }
      },
      error: () => this.storesLoaded.set(true)
    });
  }

  loadInvoice(id: string): void {
    this.invoiceService.getInvoiceById(id).subscribe({
      next: (res) => {
        if (res.succeeded && res.data) {
          this.existingInvoice.set(res.data);
          this.customerName.set(res.data.customerName);
          this.customerContact.set(res.data.customerContact || '');
          this.paymentMode.set(res.data.paymentMode);
          this.transactionId.set(res.data.transactionId || '');
          this.receivedAmount.set(res.data.receivedAmount);
          this.selectedStoreId.set(res.data.storeId);
          this.cgstPercent.set(res.data.cgstPercent || 2.5);
          this.sgstPercent.set(res.data.sgstPercent || 2.5);

          if (res.data.itemSummary) {
            const parsed = this.parseItemSummary(res.data.itemSummary);
            if (parsed.length > 0) {
              this.cart.set(parsed);
            }
          }

          // Ensure store info is loaded
          const checkStores = () => {
            try {
              const storeId = res.data?.storeId?.toLowerCase() || '';
              const store = this.stores().find(s => s?.id?.toLowerCase() === storeId);
              if (store) {
                this.cachedStore.set(store);
              }

              if (!(this.cdr as any).destroyed) {
                this.cdr.detectChanges();
              }

              if (this.isDownloadMode() || this.silentDownload) {
                setTimeout(() => {
                  try {
                    if (!(this.cdr as any).destroyed) {
                      this.cdr.detectChanges();
                    }
                    this.downloadPdf();
                  } catch (e) {
                    console.error('Error triggering download:', e);
                    this.handleLoadError('Failed to initiate PDF rendering.');
                  }
                }, 1000);
              } else if (this.isPrintMode() || this.silentPrint) {
                setTimeout(() => {
                  try {
                    if (!(this.cdr as any).destroyed) {
                      this.cdr.detectChanges();
                    }
                    this.printInvoice();
                  } catch (e) {
                    console.error('Error triggering print:', e);
                    this.handleLoadError('Failed to initiate Print dialog.');
                  }
                }, 500);
              }
            } catch (err) {
              console.error('Error checking stores:', err);
              this.handleLoadError('Error parsing invoice data.');
            }
          };

          if (this.storesLoaded()) {
            checkStores();
          } else {
            // Wait for loadStores to complete
            let attempts = 0;
            const interval = setInterval(() => {
              if (this.storesLoaded() || attempts > 50) { // Timeout after 5s
                clearInterval(interval);
                checkStores();
              }
              attempts++;
            }, 100);
          }
        } else {
          this.handleLoadError('Failed to load invoice details.');
        }
      },
      error: (err) => {
        console.error('API Error loading invoice:', err);
        this.handleLoadError('Error fetching invoice for download.');
      }
    });
  }

  private handleLoadError(message: string): void {
    this.toastService.error(MESSAGES.COMMON.ERROR, message);
    if (this.silentDownload) {
      this.onDownloadComplete.emit(false);
    }
  }

  private parseItemSummary(summary: string): CartItem[] {
    const items: CartItem[] = [];
    const regex = /(.+?)\s*\(HSN:(.+?)\)\s*x(\d+)\s*@\s*₹([\d.]+)/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(summary)) !== null) {
      items.push({
        name: match[1].trim(),
        hsnCode: match[2].trim(),
        quantity: parseInt(match[3], 10),
        rate: parseFloat(match[4]),
        discountPercent: 0,
        taxPercent: 12
      });
    }
    return items;
  }

  getStoreDisplayName(): string {
    if (this.existingInvoice()?.storeName) return this.existingInvoice()!.storeName!;
    const selId = this.selectedStoreId()?.toLowerCase();
    const s = this.stores().find(s => s?.id?.toLowerCase() === selId);
    return s?.name || this.cachedStore()?.name || MESSAGES.COMMON.DEFAULT_STORE_NAME;
  }

  getStoreAddress(): string {
    if (this.existingInvoice()?.storeAddress) return this.existingInvoice()!.storeAddress!;
    const selId = this.selectedStoreId()?.toLowerCase();
    const s = this.stores().find(s => s?.id?.toLowerCase() === selId) || this.cachedStore();
    if (!s?.addressLine) return '';
    return `${s.addressLine}, ${s.city || ''}, ${s.state || ''}`;
  }

  getStorePhone(): string {
    if (this.existingInvoice()?.storePhone) return this.existingInvoice()!.storePhone!;
    const selId = this.selectedStoreId()?.toLowerCase();
    const s = this.stores().find(s => s?.id?.toLowerCase() === selId) || this.cachedStore();
    return s?.phone || MESSAGES.COMMON.DEFAULT_PHONE;
  }

  getStoreGSTNumber(): string {
    if (this.existingInvoice()?.storeGSTNumber) return this.existingInvoice()!.storeGSTNumber!;
    const selId = this.selectedStoreId()?.toLowerCase();
    const s = this.stores().find(s => s?.id?.toLowerCase() === selId) || this.cachedStore();
    return s?.gstNumber || '';
  }

  addItem(): void {
    if (!this.newItem.name || this.newItem.rate <= 0) {
      this.toastService.warn(MESSAGES.COMMON.ERROR, MESSAGES.GENERATE_INVOICE.MESSAGES.ITEM_REQUIRED);
      return;
    }
    this.cart.set([...this.cart(), { ...this.newItem }]);
    this.newItem = {
      name: '',
      hsnCode: '',
      rate: 0,
      discountPercent: 0,
      quantity: 1,
      taxPercent: 12
    };
  }

  removeItem(index: number): void {
    const updated = [...this.cart()];
    updated.splice(index, 1);
    this.cart.set(updated);
  }

  getItemTotal(item: CartItem): number {
    const base = item.rate * item.quantity;
    const disc = base * item.discountPercent / 100;
    const taxable = base - disc;
    const tax = taxable * item.taxPercent / 100;
    return +(taxable + tax).toFixed(2);
  }

  getItemDiscountAmt(item: CartItem): number {
    return +((item.rate * item.quantity * item.discountPercent) / 100).toFixed(2);
  }

  getItemTaxableValue(item: CartItem): number {
    const base = item.rate * item.quantity;
    return +(base - (base * item.discountPercent / 100)).toFixed(2);
  }

  saveAndPrint(): void {
    if (!this.selectedStoreId()) {
      this.toastService.warn(MESSAGES.COMMON.ERROR, MESSAGES.GENERATE_INVOICE.MESSAGES.STORE_REQUIRED);
      return;
    }
    if (!this.customerName()) {
      this.toastService.warn(MESSAGES.COMMON.ERROR, MESSAGES.GENERATE_INVOICE.MESSAGES.CUSTOMER_REQUIRED);
      return;
    }
    if (this.cart().length === 0) {
      this.toastService.warn(MESSAGES.COMMON.ERROR, MESSAGES.GENERATE_INVOICE.MESSAGES.EMPTY_CART);
      return;
    }

    this.saving.set(true);

    const itemSummary = this.cart().map(item =>
      `${item.name}|${item.hsnCode || 'N/A'}|${item.quantity}|${item.rate}|${item.discountPercent}|${item.taxPercent}`
    ).join(', ');

    const request: GenerateInvoiceRequest = {
      storeId: this.selectedStoreId(),
      customerName: this.customerName(),
      customerContact: this.customerContact() || undefined,
      itemSummary,
      subTotal: Number(this.subTotal()) || 0,
      discountTotal: Number(this.discountTotal()) || 0,
      taxTotal: Number(this.taxTotal()) || 0,
      cgstTotal: Number(this.cgstAmount()) || 0,
      sgstTotal: Number(this.sgstAmount()) || 0,
      cgstPercent: Number(this.cgstPercent()) || 0,
      sgstPercent: Number(this.sgstPercent()) || 0,
      roundOff: Number(this.roundOff()) || 0,
      grandTotal: Number(this.grandTotal()) || 0,
      receivedAmount: Number(this.receivedAmount()) || 0,
      balanceDue: Number(this.balanceDue()) || 0,
      paymentMode: this.paymentMode(),
      transactionId: this.transactionId() || undefined,
      status: BillingStatus.Completed
    };

    this.invoiceService.generateInvoice(request).subscribe({
      next: (res) => {
        this.saving.set(false);
        if (res.succeeded) {
          this.toastService.success(MESSAGES.COMMON.SUCCESS, MESSAGES.GENERATE_INVOICE.MESSAGES.GENERATE_SUCCESS);
          this.existingInvoice.set(res.data);
          this.isViewMode.set(true);
          setTimeout(() => this.printInvoice(), 500);
        }
      },
      error: (err) => {
        this.saving.set(false);
        this.toastService.error(MESSAGES.COMMON.ERROR, err?.messages?.[0] || MESSAGES.GENERATE_INVOICE.MESSAGES.GENERATE_FAILED);
      }
    });
  }

  downloadPdf(): void {
    const id = this.existingInvoice()?.id;
    if (!id) return;

    this.toastService.info(MESSAGES.COMMON.PROCESSING, MESSAGES.GENERATE_INVOICE.MESSAGES.DOWNLOAD_PREPARING);
    this.invoiceService.downloadInvoicePdf(id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        
        const invoiceNum = this.existingInvoice()?.invoiceNumber || MESSAGES.COMMON.DEFAULT_FILE_NAME;
        const invoiceDate = this.existingInvoice()?.billingDate
          ? new Date(this.existingInvoice()!.billingDate).toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10);
          
        a.download = `Sale_${invoiceNum}_${invoiceDate}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        this.toastService.success(MESSAGES.GENERATE_INVOICE.MESSAGES.DOWNLOAD_SUCCESS, `Sale_${invoiceNum}_${invoiceDate}.pdf`);
        
        if (this.silentDownload) {
          this.onDownloadComplete.emit(true);
        }
      },
      error: (err) => {
        console.error('PDF download error:', err);
        this.toastService.error('Error', 'Failed to download PDF.');
        if (this.silentDownload) {
          this.onDownloadComplete.emit(false);
        }
      }
    });
  }

  printInvoice(): void {
    const id = this.existingInvoice()?.id;
    if (!id) return;

    this.toastService.info(MESSAGES.COMMON.PROCESSING, MESSAGES.GENERATE_INVOICE.MESSAGES.PRINT_PREPARING);
    this.invoiceService.downloadInvoicePdf(id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = url;
        document.body.appendChild(iframe);
        
        iframe.onload = () => {
          setTimeout(() => {
            iframe.focus();
            iframe.contentWindow?.print();
            
            setTimeout(() => {
              document.body.removeChild(iframe);
              window.URL.revokeObjectURL(url);
              
              if (this.silentPrint) {
                this.onDownloadComplete.emit(true);
              }
            }, 1000);
          }, 500);
        };
      },
      error: (err) => {
        console.error('PDF print error:', err);
        this.toastService.error(MESSAGES.COMMON.ERROR, MESSAGES.GENERATE_INVOICE.MESSAGES.PRINT_FAILED);
        if (this.silentPrint) {
          this.onDownloadComplete.emit(false);
        }
      }
    });
  }

  shareViaWhatsApp(): void {
    const invoice = this.existingInvoice();
    if (!invoice) return;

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

  createNew(): void {
    this.isViewMode.set(false);
    this.existingInvoice.set(null);
    this.customerName.set('');
    this.customerContact.set('');
    this.paymentMode.set('Cash');
    this.transactionId.set('');
    this.cart.set([]);
    this.receivedAmount.set(0);
    if (this.stores().length > 0) {
      this.selectedStoreId.set(this.stores()[0].id);
    }
  }
}
