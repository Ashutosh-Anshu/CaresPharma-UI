import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PlatformLocation } from '@angular/common';
import { interval, Subscription, take } from 'rxjs';
import { AuthService, ToastService } from '../../../core/services';
import { MESSAGES } from '../../../core/constants';
import { PrimematerialModule } from '../../../core/primematerial.module';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-verify-account',
  standalone: true,
  imports: [PrimematerialModule, RouterLink, CommonModule, FormsModule],
  templateUrl: './verify-account.component.html',
  styleUrl: './verify-account.component.scss'
})
export class VerifyAccountComponent implements OnInit, OnDestroy {
  email = "";
  ownerId = "";
  codeStr = "";
  
  otpSent = false;
  loading = false;
  resending = false;
  
  error = "";
  success = "";
  
  // Resend cooldown
  resendCooldown = 0;
  private cooldownSubscription?: Subscription;

  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  private platformLocation = inject(PlatformLocation);

  ngOnInit(): void {
    // Read email and ownerId from query params
    this.route.queryParams.subscribe(params => {
      this.email = params['email'] || "";
      this.ownerId = params['ownerId'] || "";
      
      if (!this.email) {
        this.error = "No email provided. Please check your verification link.";
        return;
      }
    });

    // Prevent back navigation
    this.preventBackNavigation();
  }

  private preventBackNavigation(): void {
    // Push current state to history
    this.platformLocation.pushState(null, '', this.platformLocation.href);
    
    // Listen for popstate events (back/forward button)
    this.platformLocation.onPopState(() => {
      // Push state again to keep the user on the same page
      this.platformLocation.pushState(null, '', this.platformLocation.href);
    });
  }

  ngOnDestroy(): void {
    this.cooldownSubscription?.unsubscribe();
  }

  sendOtp(): void {
    if (!this.email) return;

    this.loading = true;
    this.error = "";
    
    this.authService.resendMfa(this.email).subscribe({
      next: (res) => {
        this.loading = false;
        this.otpSent = true;
        this.success = res?.message || "Verification code sent to your email!";
        this.startCooldown();
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.message || "Failed to send code. Please try again.";
      }
    });
  }

  onSubmit(): void {
    if (!this.codeStr || this.codeStr.length < 6) {
      this.error = MESSAGES.AUTH.ENTER_CODE;
      return;
    }

    this.error = "";
    this.loading = true;

    this.authService
      .verifyCode({ email: this.email, code: this.codeStr }, false)
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.toastService.success('Success', 'Account verified! Please select a plan to continue.');
          
          const finalOwnerId = res.user?.ownerId || res.ownerId || this.ownerId;

          // Redirect to checkout page as requested
          this.router.navigate(['/payment-management/payment-billing'], { 
            queryParams: { plan: 'Basic', ownerId: finalOwnerId } 
          });
        },
        error: (err) => {
          this.loading = false;
          this.error = err?.message || MESSAGES.AUTH.CODE_VERIFY_FAILED;
        },
      });
  }

  resendCode(): void {
    if (this.resendCooldown > 0 || this.resending || !this.email) {
      return;
    }

    this.error = "";
    this.resending = true;

    this.authService.resendMfa(this.email).subscribe({
      next: (res) => {
        this.resending = false;
        this.toastService.info('Code Resent', res?.message || MESSAGES.AUTH.CODE_RESENT);
        this.startCooldown();
      },
      error: (err) => {
        this.resending = false;
        this.error = err?.message || MESSAGES.AUTH.CODE_RESEND_FAILED;
      },
    });
  }

  private startCooldown(seconds: number = 60): void {
    this.resendCooldown = seconds; 
    this.cooldownSubscription?.unsubscribe();

    this.cooldownSubscription = interval(1000)
      .pipe(take(seconds + 1))
      .subscribe({
        next: () => {
          if (this.resendCooldown > 0) {
            this.resendCooldown--;
          }
        },
        complete: () => {
          this.resendCooldown = 0;
        },
      });
  }

  get canResend(): boolean {
    return this.resendCooldown === 0 && !this.resending && !!this.email;
  }
}
