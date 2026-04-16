import { Component, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrimematerialModule } from '../../../core/primematerial.module';
import { GridColumn, GridAction } from '../../../core/models/grid.model';
import { Table } from 'primeng/table';

@Component({
  selector: 'app-generic-grid',
  standalone: true,
  imports: [CommonModule, PrimematerialModule],
  templateUrl: './generic-grid.component.html',
  styleUrl: './generic-grid.component.scss'
})
export class GenericGridComponent {
  @ViewChild('dt') dt!: Table;

  @Input() data: any[] = [];
  @Input() columns: GridColumn[] = [];
  @Input() actions: GridAction[] = [];
  @Input() rows: number = 10;
  @Input() showActionLabels: boolean = false;
  @Input() lazy: boolean = false;
  @Input() totalRecords: number = 0;
  @Input() loading: boolean = false;
 
  @Output() actionExecuted = new EventEmitter<{ id: string, data: any }>();
  @Output() onLazyLoad = new EventEmitter<any>();

  getStatusSeverity(status: any): any {
    if (status === null || status === undefined) return 'info';
    const s = String(status).toLowerCase();
    if (['active', 'completed', 'paid', 'success', 'true'].includes(s)) return 'success';
    if (['pending', 'warning', 'warn', 'in-progress'].includes(s)) return 'warn';
    if (['inactive', 'cancelled', 'failed', 'false', 'expired'].includes(s)) return 'danger';
    return 'info';
  }

  onActionClick(id: string, data: any) {
    this.actionExecuted.emit({ id, data });
  }

  resetPaginator(): void {
    if (this.dt) {
      this.dt.first = 0;
    }
  }
}

export * from '../../../core/models/grid.model';
