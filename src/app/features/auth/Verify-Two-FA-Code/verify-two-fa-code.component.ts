import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { interval, Subscription, take } from 'rxjs';
import { AuthService } from '../../../core/services';
import { MESSAGES } from '../../../core/constants';

import { PrimematerialModule } from '../../../core/primematerial.module';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-verify-two-fa-code',
  standalone: true,
  imports: [PrimematerialModule, RouterLink],
  templateUrl: './verify-two-fa-code.component.html',
  styleUrl: './verify-two-fa-code.component.scss'
})
export class VerifyTwoFACodeComponent implements OnInit, OnDestroy {
  codeStr = "";
  email = "";
  token = "";
  submitted = false;
  loading = false;
  resending = false;

  error = "";
  success = "";
  resendSuccess = "";

  // Resend cooldown
  resendCooldown = 0;
  private cooldownSubscription?: Subscription;

  private authService = inject(AuthService);
  private router = inject(Router);

  constructor() {
    const nav = this.router.getCurrentNavigation();
    this.email = nav?.extras?.state?.["email"] ?? "";
    this.token = nav?.extras?.state?.["token"] ?? "";
  }

  ngOnInit(): void {
    // If no email, redirect back to login
    if (!this.email) {
      this.router.navigate(["account/login"]);
    } else {
      // Start cooldown immediately on load
      this.startCooldown();
    }
  }

  ngOnDestroy(): void {
    this.cooldownSubscription?.unsubscribe();
  }

  onSubmit(): void {
    if (!this.codeStr || this.codeStr.length < 6) {
      this.error = MESSAGES.AUTH.ENTER_CODE;
      return;
    }

    this.error = "";
    this.success = "";
    this.resendSuccess = "";
    this.loading = true;

    this.authService
      .verifyCode({ email: this.email, code: this.codeStr })
      .subscribe({
        next: () => {
          this.submitted = true;
          this.loading = false;
          this.success = MESSAGES.AUTH.CODE_VERIFIED;

          const role = this.authService.getRole()?.toLowerCase();
          const targetDashboard = role === 'superadmin' 
            ? '/super-admin/dashboard' 
            : '/owner-dashboard';

          setTimeout(() => this.router.navigate([targetDashboard]), 1200);
        },
        error: (err) => {
          this.loading = false;
          this.error =
            err?.message || MESSAGES.AUTH.CODE_VERIFY_FAILED;
        },
      });
  }

  resendCode(): void {
    if (this.resendCooldown > 0 || this.resending || !this.email) {
      return;
    }

    this.error = "";
    this.resendSuccess = "";
    this.resending = true;

    this.authService.resendMfa(this.email).subscribe({
      next: (res) => {
        this.resending = false;
        this.resendSuccess = res?.message || MESSAGES.AUTH.CODE_RESENT;
        this.startCooldown();
      },
      error: (err) => {
        this.resending = false;
        this.error = err?.message || MESSAGES.AUTH.CODE_RESEND_FAILED;
      },
    });
  }

  private startCooldown(): void {
    this.resendCooldown = 60; // 1 minute cooldown
    this.cooldownSubscription?.unsubscribe();

    this.cooldownSubscription = interval(1000)
      .pipe(take(61)) // To include 0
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
