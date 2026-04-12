import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DemoRequestService } from '../../../../core/services/demo-request/demo-request.service';
import { GenericGridComponent, GridColumn, GridAction } from '../../../../shared/components/generic-grid/generic-grid.component';
import { DemoRequestResponse, DemoRequestStatus } from '../../../../core/models/demo-request.model';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-super-admin-demo-requests',
  standalone: true,
  imports: [CommonModule, GenericGridComponent],
  templateUrl: './demo-requests.component.html',
  styles: [`
    .page-container { padding: 24px; }
    .header-mb { margin-bottom: 24px; }
    h2 { font-weight: 800; letter-spacing: -0.5px; margin: 0; }
    p { color: var(--text-secondary); margin: 4px 0 0; }
  `]
})
export class SuperAdminDemoRequestsComponent implements OnInit {
  private demoService = inject(DemoRequestService);
  private messageService = inject(MessageService);

  public requests: any[] = [];
  public loading = true;

  public columns: GridColumn[] = [
    { field: 'requestorName', header: 'Name', sortable: true },
    { field: 'email', header: 'Email', sortable: true },
    { field: 'phone', header: 'Phone' },
    { field: 'pharmacyName', header: 'Pharmacy' },
    { field: 'createdAt', header: 'Requested On', type: 'date', sortable: true },
    { field: 'status', header: 'Status', type: 'status' }
  ];

  public actions: GridAction[] = [
    { id: 'view', icon: 'pi pi-eye', label: 'View Details', severity: 'info' },
    { id: 'contact', icon: 'pi pi-phone', label: 'Mark Contacted', severity: 'success' }
  ];

  ngOnInit() {
    this.loadRequests();
  }

  loadRequests() {
    this.loading = true;
    this.demoService.getAllDemoRequests().subscribe({
      next: (res) => {
        if (res.succeeded) {
          // Map enum to string for generic grid display
          this.requests = (res.data || []).map(req => ({
            ...req,
            status: this.getStatusLabel(req.status)
          }));
        }
        this.loading = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load demo requests' });
        this.loading = false;
      }
    });
  }

  private getStatusLabel(status: any): string {
    const statusMap: any = {
      0: 'New',
      1: 'In-Progress',
      2: 'Contacted',
      3: 'Completed',
      4: 'Cancelled'
    };
    return statusMap[status] || 'New';
  }

  handleAction(event: { id: string, data: any }) {
    if (event.id === 'contact') {
      this.messageService.add({ severity: 'info', summary: 'Update', detail: 'Status update logic coming soon!' });
    } else {
      console.log('Action:', event.id, event.data);
    }
  }
}
