import { Component, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { fromEvent } from 'rxjs';
import { debounceTime, filter, map } from 'rxjs/operators';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MenubarModule } from 'primeng/menubar';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { DialogModule } from 'primeng/dialog';
import { MenuItem } from 'primeng/api';
import { ThemeService } from '../services/theme.service';
import { SharedModule } from '../../shared/shared.module';
import { SubscriptionPlanService } from '../services';
import { SubscriptionPlan, SubscriptionPlanType } from '../models';

import { BookDemoSidebarComponent } from '../../shared/components/book-demo-sidebar/book-demo-sidebar.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ButtonModule, CardModule, MenubarModule, ToggleButtonModule, DialogModule, SharedModule, BookDemoSidebarComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  private subscriptionPlanService = inject(SubscriptionPlanService);
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  public themeService = inject(ThemeService);

  // Signals for state
  showFeaturePopup = false;
  showBookDemoSidebar = signal(false);
  private hasAutoOpened = false;

  mobileMenuOpen = false;
  pricingPlans: any[] = [];
  isLoading = true;

  constructor() {
    // 💡 Reactive Scroll Trigger: Detect 2-second pause after scrolling past threshold
    fromEvent(window, 'scroll').pipe(
      takeUntilDestroyed(),
      map(() => window.pageYOffset || document.documentElement.scrollTop),
      filter(pos => pos > 400 && !this.hasAutoOpened),
      debounceTime(2000)
    ).subscribe(() => {
      if (!this.showBookDemoSidebar()) {
        this.showBookDemoSidebar.set(true);
        this.hasAutoOpened = true;
      }
    });
  }

  ngOnInit() {
    this.loadPlans();
    
    this.router.events.subscribe(() => {
      if (this.router.url.includes('/services')) {
        this.scrollToSection('services');
      } else if (this.router.url.includes('/about')) {
        this.scrollToSection('about');
      }
    });

    if (this.router.url.includes('/services')) {
      setTimeout(() => this.scrollToSection('services'), 500);
    } else if (this.router.url.includes('/about')) {
      setTimeout(() => this.scrollToSection('about'), 500);
    }
  }

  loadPlans() {
    this.isLoading = true;
    this.subscriptionPlanService.getSubscriptionPlans().subscribe({
      next: (res) => {
        if (res.succeeded && res.data) {
          this.pricingPlans = res.data.map(p => {
            let badgeText = '';
            if (p.type === SubscriptionPlanType.Standard) badgeText = 'Most Popular';
            else if (p.type === SubscriptionPlanType.Premium) badgeText = 'Premium';

            return {
              ...p,
              price: p.price > 0 ? `₹${p.price}` : 'Free/Contact',
              period: p.price > 0 ? (p.durationInDays === 30 ? '/mo' : `/${p.durationInDays} days`) : '',
              badgeText: badgeText,
              features: this.getFeatures(p.description)
            };
          });
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching plans:', err);
        this.isLoading = false;
      }
    });
  }

  getFeatures(description: string | undefined): string[] {
    if (!description) return [];
    return description.split(',').map(f => f.trim());
  }

  selectPlan(plan: any) {
    this.router.navigate(['/payment-management/payment-billing'], { 
      queryParams: { plan: plan.name }, 
      state: { plan } 
    });
  }

  scrollToSection(id: string) {
    const element = document.getElementById(id);
    if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  onFeatureClick() {
    this.showFeaturePopup = true;
  }

  menuItems: MenuItem[] = [
    { label: 'Home', icon: 'pi pi-home', routerLink: ['/'] },
    { label: 'Features', icon: 'pi pi-star', routerLink: ['/features'] },
    { label: 'Pricing', icon: 'pi pi-dollar', routerLink: ['/pricing'] },
    { label: 'About', icon: 'pi pi-info-circle', routerLink: ['/about'] },
    { label: 'Contact', icon: 'pi pi-envelope', routerLink: ['/contact'] }
  ];

  features = [
    { title: 'Smart Inventory', description: 'Track stock levels, expiry dates, and reorder points.', icon: 'pi pi-box', color: '#19B6E6' },
    { title: 'Professional Billing', description: 'Generate GST-compliant invoices and manage payments.', icon: 'pi pi-file-edit', color: '#10B981' },
    { title: 'Insightful Analytics', description: 'Gain deep insights into sales and profit margins.', icon: 'pi pi-chart-bar', color: '#FFD54F' },
    { title: 'Omnichannel Sales', description: 'Manage physical store and online presence unified.', icon: 'pi pi-shopping-cart', color: '#818CF8' }
  ];

  clients = [
    { name: 'MediCare Plus', logo: '🏥' },
    { name: 'HealthFirst', logo: '💊' },
    { name: 'PharmaCorp', logo: '⚕️' },
    { name: 'Wellness Hub', logo: '🏥' },
    { name: 'CareMax', logo: '💉' },
    { name: 'HealthLink', logo: '🩺' }
  ];

  premiumServices = [
    {
      title: 'Smart Inventory',
      description: 'End-to-end stock management with real-time tracking.',
      icon: 'pi pi-box',
      image: '/assets/images/service-inventory-mixed.png',
      glowColor: 'rgba(0, 229, 255, 0.4)',
      points: ['Auto-expiry Alerts', 'Batch Management', 'Stock Optimization']
    },
    {
      title: 'Digital Billing',
      description: 'Lightning-fast GST invoicing and payment handling.',
      icon: 'pi pi-receipt',
      image: '/assets/images/service-billing-mixed.png',
      glowColor: 'rgba(16, 185, 129, 0.4)',
      points: ['Quick Bill Generation', 'GST Compliant', 'Multiple Payment Modes']
    },
    {
      title: 'Advanced Analytics',
      description: 'Deep data insights to grow your medical business.',
      icon: 'pi pi-chart-line',
      image: '/assets/images/service-analytics-mixed.png',
      glowColor: 'rgba(255, 213, 79, 0.4)',
      points: ['Sales Prediction', 'Profit Analysis', 'Regulatory Reports']
    }
  ];
}
