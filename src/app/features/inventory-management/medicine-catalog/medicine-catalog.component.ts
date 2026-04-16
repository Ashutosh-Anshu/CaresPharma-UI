import { Component, OnInit, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { PrimematerialModule } from '../../../core/primematerial.module';
import { InventoryService } from '../../../core/services/inventory/inventory.service';
import { CatalogMedicine, AddMedicineRequest, GridRequest } from '../../../core/models';
import { MESSAGES } from '../../../core/constants/messages.const';
import { MessageService } from 'primeng/api';
import {
  GenericGridComponent,
  GridColumn,
  GridAction
} from '../../../shared/components/generic-grid/generic-grid.component';
import { FormErrorComponent } from '../../../shared/components/form-error/form-error.component';
import { GenericSearchComponent } from '../../../shared/components/generic-search/generic-search.component';

@Component({
  selector: 'app-medicine-catalog',
  standalone: true,
  imports: [
    CommonModule,
    PrimematerialModule,
    GenericGridComponent,
    ReactiveFormsModule,
    FormErrorComponent,
    GenericSearchComponent
  ],
  providers: [MessageService],
  templateUrl: './medicine-catalog.component.html',
  styleUrl: './medicine-catalog.component.scss'
})
export class MedicineCatalogComponent implements OnInit {

  @ViewChild('gridRef') gridRef!: GenericGridComponent;

  // ── DI ────────────────────────────────────────────────────
  private inventoryService = inject(InventoryService);
  private messageService   = inject(MessageService);
  private fb               = inject(FormBuilder);

  // ── Messages ─────────────────────────────────────────────
  public messages       = MESSAGES.MEDICINE_CATALOG;
  public commonMessages = MESSAGES.COMMON;

  // ── State ─────────────────────────────────────────────────
  public medicines    = signal<CatalogMedicine[]>([]);
  public loading      = signal<boolean>(true);
  public showAddDialog  = signal<boolean>(false);
  public isSubmitting   = signal<boolean>(false);

  public pageNumber   = signal<number>(1);
  public pageSize     = signal<number>(10);
  public totalRecords = signal<number>(0);
  private lastSearchQuery = '';

  // ── Reactive form ─────────────────────────────────────────
  public medicineForm: FormGroup;

  // ── Grid config ───────────────────────────────────────────
  public columns: GridColumn[] = [
    { field: 'name',         header: this.messages.COLUMNS.NAME,         sortable: true },
    { field: 'composition',  header: this.messages.COLUMNS.COMPOSITION,  sortable: true },
    { field: 'manufacturer', header: this.messages.COLUMNS.MANUFACTURER, sortable: true },
    { field: 'category',     header: this.messages.COLUMNS.CATEGORY,     sortable: true, type: 'badge' },
    { field: 'description',  header: this.messages.COLUMNS.DESCRIPTION,  sortable: false },
  ];

  public actions: GridAction[] = [
    { id: 'edit',   icon: 'pi pi-pencil', label: this.commonMessages.EDIT,   severity: 'info'    },
    { id: 'delete', icon: 'pi pi-trash',  label: this.commonMessages.DELETE, severity: 'danger'  }
  ];

  // ── Constructor ───────────────────────────────────────────
  constructor() {
    this.medicineForm = this.fb.group({
      name:         ['', [Validators.required, Validators.minLength(2)]],
      composition:  ['', [Validators.required]],
      manufacturer: [''],
      category:     [''],
      description:  ['']
    });
  }

  // ── Lifecycle ─────────────────────────────────────────────
  ngOnInit(): void {
    // Initial load will be handled by onLazyLoad from the grid
  }

  // ── Data ──────────────────────────────────────────────────
  loadMedicines(): void {
    this.loading.set(true);
    const request: GridRequest = {
      pageNumber: this.pageNumber(),
      pageSize: this.pageSize(),
      searchTerm: this.lastSearchQuery
    };
    this.inventoryService.getMedicines(request).subscribe({
      next: (res) => {
        this.medicines.set(res.data);
        this.totalRecords.set(res.totalCount);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.messageService.add({
          severity: 'error',
          summary:  this.commonMessages.ERROR,
          detail:   this.messages.MESSAGES.LOAD_FAILED
        });
      }
    });
  }

  // ── Search ────────────────────────────────────────────────
  onSearch(query: string): void {
    this.lastSearchQuery = query;
    this.pageNumber.set(1);
    this.loadMedicines();
  }

  onLazyLoad(event: any): void {
    if (event.first !== undefined && event.rows !== undefined) {
      const page = Math.floor(event.first / event.rows) + 1;
      this.pageNumber.set(page);
      this.pageSize.set(event.rows);
      this.loadMedicines();
    }
  }

  // ── Dialog ────────────────────────────────────────────────
  openAddDialog(): void {
    this.medicineForm.reset();
    this.showAddDialog.set(true);
  }

  // ── Grid action handler ───────────────────────────────────
  onAction(event: { id: string; data: CatalogMedicine }): void {
    switch (event.id) {
      case 'edit':
        this.openEditDialog(event.data);
        break;
      case 'delete':
        this.deleteMedicine(event.data);
        break;
    }
  }

  // ── Edit (stub – wire to your own edit dialog/logic) ─────
  openEditDialog(medicine: CatalogMedicine): void {
    this.medicineForm.patchValue(medicine);
    this.showAddDialog.set(true);
  }

  // ── Delete (stub – add confirmation dialog if needed) ────
  deleteMedicine(medicine: CatalogMedicine): void {
    // Example: this.inventoryService.deleteMedicine(medicine.id).subscribe(...)
    console.warn('Delete not yet implemented for:', medicine);
  }

  // ── Save ──────────────────────────────────────────────────
  saveMedicine(): void {
    if (this.medicineForm.invalid) {
      this.medicineForm.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary:  'Validation Error',
        detail:   this.messages.MESSAGES.VALIDATION_ERROR
      });
      return;
    }

    this.isSubmitting.set(true);
    const request: AddMedicineRequest = this.medicineForm.value;

    this.inventoryService.addMedicine(request).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.showAddDialog.set(false);
        this.messageService.add({
          severity: 'success',
          summary:  this.commonMessages.SUCCESS,
          detail:   this.messages.MESSAGES.ADD_SUCCESS
        });
        this.pageNumber.set(1);
        this.gridRef?.resetPaginator();
        this.loadMedicines();
      },
      error: () => {
        this.isSubmitting.set(false);
        this.messageService.add({
          severity: 'error',
          summary:  this.commonMessages.ERROR,
          detail:   this.messages.MESSAGES.ADD_FAILED
        });
      }
    });
  }
}