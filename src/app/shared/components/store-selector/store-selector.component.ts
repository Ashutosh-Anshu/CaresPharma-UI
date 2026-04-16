import { Component, EventEmitter, Input, OnInit, Output, forwardRef, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { StoreService } from '../../../core/services/store/store.service';
import { Store } from '../../../core/models/store/store.model';
import { DropdownModule } from 'primeng/dropdown';

@Component({
  selector: 'app-store-selector',
  standalone: true,
  imports: [CommonModule, DropdownModule, FormsModule],
  templateUrl: './store-selector.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => StoreSelectorComponent),
      multi: true
    }
  ]
})
export class StoreSelectorComponent implements OnInit, ControlValueAccessor {
  private storeService = inject(StoreService);

  @Input() placeholder: string = 'Select a Store';
  @Input() styleClass: string = 'w-full glass-input';
  @Input() appendTo: any = 'body';
  @Input() showClear: boolean = false;
  @Input() showAllOption: boolean = false;
  @Input() allOptionLabel: string = 'All Stores';
  
  @Output() storeSelected = new EventEmitter<Store>();
  @Output() selectionChange = new EventEmitter<string>();

  public stores = signal<Store[]>([]);
  public loading = signal<boolean>(false);
  
  private _value: string = '';
  
  get value() { return this._value; }
  set value(val: string) {
    if (val !== this._value) {
      this._value = val;
      this.onChange(val);
      this.onTouched();
    }
  }

  // ControlValueAccessor methods
  onChange: any = () => {};
  onTouched: any = () => {};

  ngOnInit() {
    this.fetchStores();
  }

  /**
   * Fetches stores from the service with null safety.
   */
  fetchStores() {
    this.loading.set(true);
    this.storeService.getMyStores().subscribe({
      next: (res) => {
        let fetchedStores = res.data || [];
        
        if (this.showAllOption) {
          const allOption: any = { id: '', name: this.allOptionLabel };
          fetchedStores = [allOption, ...fetchedStores];
        }

        this.stores.set(fetchedStores);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onDropdownChange(event: any) {
    this.selectionChange.emit(event.value);
    const store = this.stores().find(s => s.id === event.value);
    if (store && store.id !== '') {
      this.storeSelected.emit(store);
    }
  }

  selectedStore() {
    return this.stores().find(s => s.id === this.value);
  }

  writeValue(value: any): void {
    this._value = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    // Implement if needed
  }
}
