import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PrimematerialModule } from '../../core/primematerial.module';
import { CommonService } from '../../core/services/common';
import { StoreService } from '../../core/services/store/store.service';
import { ToastService } from '../../core/services/notification/toast.service';
import { GenericGridComponent, GridColumn, GridAction } from '../../shared/components/generic-grid/generic-grid.component';
import { State } from '../../core/models';
import { Store } from '../../core/models/store/store.model';
import { phoneNumberValidator } from '../../core/validators';
import { FormErrorComponent } from '../../shared';

@Component({
    selector: 'app-store-management',
    standalone: true,
    imports: [CommonModule, FormsModule, ReactiveFormsModule, PrimematerialModule, GenericGridComponent, FormErrorComponent],
    templateUrl: './store-management.component.html',
    styleUrl: './store-management.component.scss'
})
export class StoreManagementComponent implements OnInit {
    private commonService = inject(CommonService);
    private storeService = inject(StoreService);
    private toastService = inject(ToastService);
    private fb = inject(FormBuilder);

    stores = signal<Store[]>([]);
    states = signal<State[]>([]);
    showAddStoreDialog = signal(false);
    savingStore = signal(false);
    storeForm!: FormGroup;

    storeColumns: GridColumn[] = [
        { field: 'name', header: 'Store Name', sortable: true },
        { field: 'city', header: 'City', sortable: true, width: '140px' },
        { field: 'state', header: 'State', sortable: true, width: '140px' },
        { field: 'phone', header: 'Phone', sortable: false, width: '140px' },
        { field: 'isActive', header: 'Active', type: 'boolean', sortable: true, width: '80px' }
    ];

    storeActions: GridAction[] = [
        { id: 'view', label: 'View', icon: 'pi pi-eye', severity: 'info', tooltip: 'View Store' }
    ];

    ngOnInit() {
        this.initStoreForm();
        this.loadStores();
        this.loadStates();
    }

    private initStoreForm(): void {
        this.storeForm = this.fb.group({
            name: ['', Validators.required],
            phone: ['', [Validators.required, phoneNumberValidator()]],
            gstNumber: ['', Validators.required],
            addressLine: ['', Validators.required],
            city: ['', Validators.required],
            postalCode: ['', [Validators.required, Validators.pattern(/^\d{5,6}$/)]],
            stateId: ['', Validators.required]
        });
    }

    loadStores(): void {
        this.storeService.getMyStores().subscribe({
            next: (res) => {
                if (res.succeeded && res.data) {
                    this.stores.set(res.data);
                }
            }
        });
    }

    loadStates(): void {
        this.commonService.getState().subscribe({
            next: (res: State[]) => {
                this.states.set(res);
            }
        });
    }

    openAddStoreDialog(): void {
        this.storeForm.reset();
        this.showAddStoreDialog.set(true);
    }

    closeAddStoreDialog(): void {
        this.showAddStoreDialog.set(false);
    }

    saveStore(): void {
        if (this.storeForm.invalid) {
            this.storeForm.markAllAsTouched();
            return;
        }

        this.savingStore.set(true);
        this.storeService.addStore(this.storeForm.getRawValue()).subscribe({
            next: (res) => {
                this.savingStore.set(false);
                if (res.succeeded) {
                    this.toastService.success('Success', 'Store added successfully.');
                    this.showAddStoreDialog.set(false);
                    this.loadStores();
                }
            },
            error: () => {
                this.savingStore.set(false);
            }
        });
    }

    onStoreAction(event: { id: string; data: Store }): void {
        // View store details - can be expanded later
    }
}
