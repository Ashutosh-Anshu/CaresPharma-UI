import { Component, OnInit, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrimematerialModule } from '../../../core/primematerial.module';
import { InventoryService } from '../../../core/services';
import { InventoryItem, GridRequest, PaginatedResult } from '../../../core/models';
import { MESSAGES } from '../../../core/constants/messages.const';
import { MessageService } from 'primeng/api';
import { StoreSelectorComponent } from '../../../shared/components/store-selector/store-selector.component';
import { GenericSearchComponent } from '../../../shared/components/generic-search/generic-search.component';
import { GenericGridComponent, GridColumn, GridAction } from '../../../shared/components/generic-grid/generic-grid.component';
import { SharedModule } from '../../../shared/shared.module';

@Component({
  selector: 'app-current-stock',
  standalone: true,
  imports: [
    CommonModule, 
    PrimematerialModule,
    StoreSelectorComponent,
    GenericSearchComponent,
    GenericGridComponent,
    SharedModule
  ],
  providers: [MessageService],
  templateUrl: './inventory.component.html',
  styleUrl: './inventory.component.scss'
})
export class InventoryComponent implements OnInit {
  @ViewChild('gridRef') gridRef!: GenericGridComponent;

  private inventoryService = inject(InventoryService);
  private messageService = inject(MessageService);

  public messages = MESSAGES.INVENTORY;
  public commonMessages = MESSAGES.COMMON;

  // -- Grid State --
  public items = signal<InventoryItem[]>([]);
  public loading = signal<boolean>(true);
  public pageNumber = signal<number>(1);
  public pageSize = signal<number>(10);
  public totalRecords = signal<number>(0);
  public selectedStoreId = signal<string | undefined>(undefined);
  private lastSearchQuery = '';

  // -- Grid Config --
  public columns: GridColumn[] = [
    { field: 'medicineName', header: this.messages.MEDICINE_NAME, sortable: true },
    { field: 'category', header: this.messages.CATEGORY, sortable: true },
    { field: 'batchNo', header: this.messages.BATCH_NO, sortable: true },
    { field: 'stockQty', header: this.messages.STOCK_QTY, sortable: true, type: 'text' },
    { field: 'purchasePrice', header: this.messages.PURCHASE_PRICE, sortable: true, type: 'currency' },
    { field: 'sellingPrice', header: this.messages.SELLING_PRICE, sortable: true, type: 'currency' },
    { field: 'expiryDate', header: this.messages.EXPIRY_DATE, sortable: true, type: 'date' },
    { field: 'rackNo', header: 'Rack No', sortable: true },
  ];

  public actions: GridAction[] = [
    { id: 'delete', icon: 'pi pi-trash', label: 'Delete', severity: 'danger' }
  ];

  ngOnInit() {
    this.loadInventory();
  }

  loadInventory() {
    this.loading.set(true);
    const request: GridRequest = {
      pageNumber: this.pageNumber(),
      pageSize: this.pageSize(),
      searchTerm: this.lastSearchQuery
    };

    this.inventoryService.getInventory(request, this.selectedStoreId()).subscribe({
      next: (res: PaginatedResult<InventoryItem>) => {
        this.items.set(res.data || []);
        this.totalRecords.set(res.totalCount || 0);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load inventory' });
      }
    });
  }

  onLazyLoad(event: any) {
    if (event.first !== undefined && event.rows !== undefined) {
      const page = Math.floor(event.first / event.rows) + 1;
      this.pageNumber.set(page);
      this.pageSize.set(event.rows);
      this.loadInventory();
    }
  }

  onStoreChange(storeId: string) {
    this.selectedStoreId.set(storeId);
    this.pageNumber.set(1);
    this.gridRef?.resetPaginator();
    this.loadInventory();
  }

  onSearch(query: string) {
    this.lastSearchQuery = query;
    this.pageNumber.set(1);
    this.gridRef?.resetPaginator();
    this.loadInventory();
  }

  onAction(event: { id: string; data: InventoryItem }) {
    if (event.id === 'delete') {
      this.deleteItem(event.data);
    }
  }

  deleteItem(item: InventoryItem) {
    this.inventoryService.deleteItem(item.id).subscribe(() => {
      this.messageService.add({ severity: 'success', summary: 'Deleted', detail: `${item.medicineName} removed from inventory` });
      this.loadInventory();
    });
  }
}
