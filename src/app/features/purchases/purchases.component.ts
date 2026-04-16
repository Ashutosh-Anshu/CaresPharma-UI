import { Component, OnInit, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { PrimematerialModule } from '../../core/primematerial.module';
import { PurchasesService } from '../../core/services';
import { InventoryService } from '../../core/services/inventory/inventory.service';
import { PurchaseOrder, CreatePurchaseOrderRequest, CatalogMedicine, GridRequest, ReceivePurchaseOrderRequest } from '../../core/models';
import { MESSAGES } from '../../core/constants/messages.const';
import { PURCHASE_ORDER_STATUS } from '../../core/constants/purchases-status.const';
import { StoreSelectorComponent } from '../../shared/components/store-selector/store-selector.component';
import { FormErrorComponent } from '../../shared/components/form-error/form-error.component';
import { MessageService } from 'primeng/api';
import { SharedModule } from '../../shared/shared.module';
import { GenericSearchComponent } from '../../shared/components/generic-search/generic-search.component';
import { GenericGridComponent, GridColumn, GridAction } from '../../shared/components/generic-grid/generic-grid.component';

@Component({
  selector: 'app-purchases',
  standalone: true,
  imports: [
    CommonModule, 
    PrimematerialModule, 
    ReactiveFormsModule, 
    StoreSelectorComponent, 
    FormErrorComponent, 
    SharedModule,
    GenericSearchComponent,
    GenericGridComponent
  ],
  providers: [MessageService],
  templateUrl: './purchases.component.html',
  styleUrl: './purchases.component.scss'
})
export class PurchasesComponent implements OnInit {
  @ViewChild('gridRef') gridRef!: GenericGridComponent;

  private purchasesService = inject(PurchasesService);
  private inventoryService = inject(InventoryService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  public messages = MESSAGES.PURCHASES;
  public commonMessages = MESSAGES.COMMON;

  // ── Grid State ─────────────────────────────────────────────
  public orders = signal<PurchaseOrder[]>([]);
  public loading = signal<boolean>(false);
  public pageNumber = signal<number>(1);
  public pageSize = signal<number>(10);
  public totalRecords = signal<number>(0);
  public selectedStoreId = signal<string | undefined>(undefined);
  private lastSearchQuery = '';
  
  // ── New Order Dialog State ────────────────────────────────
  public showNewOrderDialog = signal<boolean>(false);
  public savingOrder = signal<boolean>(false);
  public orderForm!: FormGroup;
  
  // ── Medicine Search State ─────────────────────────────────
  public filteredMedicines = signal<CatalogMedicine[]>([]);

  // ── Grid Config ────────────────────────────────────────────
  public columns: GridColumn[] = [
    { field: 'orderNumber',  header: this.messages.ORDER_ID, sortable: true },
    { field: 'supplierName', header: this.messages.SUPPLIER, sortable: true },
    { field: 'orderDate',    header: this.messages.DATE,     sortable: true, type: 'date' },
    { field: 'status',       header: this.messages.STATUS,   sortable: true, type: 'badge' },
  ];

  public actions: GridAction[] = [
    { id: 'receive', icon: 'pi pi-box',   label: 'Receive', severity: 'success' },
    { id: 'view',    icon: 'pi pi-eye',   label: 'View',    severity: 'info' },
    { id: 'print',   icon: 'pi pi-print', label: 'Print',   severity: 'secondary' }
  ];

  // ── Receive Order Dialog State ────────────────────────────
  public showReceiveDialog = signal<boolean>(false);
  public savingEntry = signal<boolean>(false);
  public receiveForm!: FormGroup;
  public selectedOrder = signal<PurchaseOrder | null>(null);

  ngOnInit() {
    this.initOrderForm();
    this.initReceiveForm();
  }

  initOrderForm() {
    this.orderForm = this.fb.group({
      storeId: [null, Validators.required],
      supplierName: ['', Validators.required],
      items: this.fb.array([])
    });
    this.addItem(); 
  }

  initReceiveForm() {
    this.receiveForm = this.fb.group({
      receivedItems: this.fb.array([])
    });
  }

  get items() {
    return this.orderForm.get('items') as FormArray;
  }

  get receivedItems() {
    return this.receiveForm.get('receivedItems') as FormArray;
  }

  addItem() {
    const itemGroup = this.fb.group({
      medicine: [null, Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]]
    });
    this.items.insert(0, itemGroup); // Insert at top
  }

  removeItem(index: number) {
    if (this.items.length > 1) {
      this.items.removeAt(index);
    }
  }

  loadOrders() {
    this.loading.set(true);
    const request: GridRequest = {
      pageNumber: this.pageNumber(),
      pageSize: this.pageSize(),
      searchTerm: this.lastSearchQuery
    };
    this.purchasesService.getPurchases(request, this.selectedStoreId()).subscribe({
      next: (res) => {
        this.orders.set(res.data || []);
        this.totalRecords.set(res.totalCount || 0);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onStoreChange(storeId: string) {
    this.selectedStoreId.set(storeId);
    this.pageNumber.set(1);
    this.loadOrders();
  }

  onSearch(query: string) {
    this.lastSearchQuery = query;
    this.pageNumber.set(1);
    this.loadOrders();
  }

  onLazyLoad(event: any) {
    if (event.first !== undefined && event.rows !== undefined) {
      const page = Math.floor(event.first / event.rows) + 1;
      this.pageNumber.set(page);
      this.pageSize.set(event.rows);
      this.loadOrders();
    }
  }

  onAction(event: { id: string; data: PurchaseOrder }) {
    switch (event.id) {
      case 'receive':
        this.openReceiveDialog(event.data);
        break;
      case 'view':
        this.messageService.add({ severity: 'info', summary: 'View Order', detail: `Viewing order ${event.data.orderNumber}` });
        break;
      case 'print':
        this.messageService.add({ severity: 'info', summary: 'Print Order', detail: `Printing order ${event.data.orderNumber}` });
        break;
    }
  }

  openReceiveDialog(order: PurchaseOrder) {
    this.selectedOrder.set(order);
    this.receivedItems.clear();
    
    order.items?.forEach(item => {
      const remainingQty = item.orderedQuantity - item.receivedQuantity;
      this.receivedItems.push(this.fb.group({
        purchaseOrderItemId: [item.id],
        medicineName: [item.medicineName],
        orderedQty: [item.orderedQuantity],
        receivedQty: [item.receivedQuantity],
        pendingQty: [remainingQty > 0 ? remainingQty : 0],
        newReceivedQty: [remainingQty > 0 ? remainingQty : 0, [Validators.required, Validators.min(0)]],
        batchNo: ['', Validators.required],
        expiryDate: [null, Validators.required],
        purchasePrice: [0, [Validators.required, Validators.min(0)]],
        sellingPrice: [0, [Validators.required, Validators.min(0)]],
        rackNo: ['']
      }));
    });

    this.showReceiveDialog.set(true);
  }

  submitReceiveEntry() {
    if (this.receiveForm.invalid || !this.selectedOrder()) {
      this.receiveForm.markAllAsTouched();
      return;
    }

    this.savingEntry.set(true);
    const formValue = this.receiveForm.value;
    
    // Only include items where newReceivedQty > 0
    const receivedItems = formValue.receivedItems
      .filter((item: any) => item.newReceivedQty > 0)
      .map((item: any) => ({
        purchaseOrderItemId: item.purchaseOrderItemId,
        receivedQuantity: item.newReceivedQty,
        batchNo: item.batchNo,
        expiryDate: item.expiryDate,
        purchasePrice: item.purchasePrice,
        sellingPrice: item.sellingPrice,
        rackNo: item.rackNo
      }));

    if (receivedItems.length === 0) {
      this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'Please enter received quantity for at least one item.' });
      this.savingEntry.set(false);
      return;
    }

    const request: ReceivePurchaseOrderRequest = {
      purchaseOrderId: this.selectedOrder()!.id,
      receivedItems: receivedItems
    };

    this.purchasesService.receivePurchaseOrder(request).subscribe({
      next: (res) => {
        if (res.succeeded) {
          this.messageService.add({ 
            severity: 'success', 
            summary: this.commonMessages.SUCCESS, 
            detail: this.messages.MESSAGES.RECEIVE_SUCCESS 
          });
          this.showReceiveDialog.set(false);
          this.loadOrders();
        }
        this.savingEntry.set(false);
      },
      error: () => {
        this.messageService.add({ 
          severity: 'error', 
          summary: this.commonMessages.ERROR, 
          detail: this.messages.MESSAGES.RECEIVE_FAILED 
        });
        this.savingEntry.set(false);
      }
    });
  }

  searchMedicines(event: any) {
    const request: GridRequest = {
      pageNumber: 1,
      pageSize: 10,
      searchTerm: event.query
    };
    this.inventoryService.getMedicines(request).subscribe({
      next: (res) => {
        this.filteredMedicines.set(res.data || []);
      }
    });
  }

  openNewOrderDialog() {
    this.initOrderForm();
    this.showNewOrderDialog.set(true);
  }

  placeOrder() {
    if (this.orderForm.invalid) {
      this.orderForm.markAllAsTouched();
      this.messageService.add({ 
        severity: 'error', 
        summary: this.commonMessages.ERROR, 
        detail: this.messages.MESSAGES.VALIDATION_ERROR 
      });
      return;
    }

    this.savingOrder.set(true);
    const formValue = this.orderForm.value;
    
    const request: CreatePurchaseOrderRequest = {
      storeId: formValue.storeId,
      supplierName: formValue.supplierName,
      items: formValue.items.map((item: any) => ({
        medicineId: item.medicine.id,
        quantity: item.quantity
      }))
    };

    this.purchasesService.createPurchaseOrder(request).subscribe({
      next: (res) => {
        if (res.succeeded) {
          this.messageService.add({ 
            severity: 'success', 
            summary: this.commonMessages.SUCCESS, 
            detail: this.messages.MESSAGES.CREATE_SUCCESS 
          });
          this.showNewOrderDialog.set(false);
          this.gridRef?.resetPaginator();
          this.loadOrders();
        }
        this.savingOrder.set(false);
      },
      error: () => {
        this.messageService.add({ 
          severity: 'error', 
          summary: this.commonMessages.ERROR, 
          detail: this.messages.MESSAGES.CREATE_FAILED 
        });
        this.savingOrder.set(false);
      }
    });
  }
}
