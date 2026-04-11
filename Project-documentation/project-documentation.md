> [!NOTE]
> **To the Developer Cloning this Repo:** If you are reading this in VS Code instead of GitHub, please press `Ctrl + Shift + V` (Windows) or `Cmd + Shift + V` (Mac) to activate **Markdown Preview Mode**. This will properly render all the professional colors, screenshots, and formatting for the best reading experience!
Thank you ! 😊

<div style="background-color: #1e1e2d; padding: 40px 20px; border-radius: 12px; color: #ffffff; text-align: center; margin-bottom: 30px; font-family: Arial, sans-serif;">
  <h1 style="color: #00e5ff; font-size: 2.8em; margin: 0 0 15px 0;">💊 CaresPharma Enterprise</h1>
  <p style="font-size: 1.3em; color: #a4b0be; margin: 0; font-weight: 300;">Next-Generation Pharmacy Network & Operations Management</p>
</div>

## 📌 Project Overview
CaresPharma is a highly scalable, multi-tenant SaaS platform built for pharmacy owners to manage multiple physical store branches, track complex inventory, generate GST-compliant invoices, and gain powerful sales insights. 

The software includes a rich UI with dedicated support channels, a completely responsive dark mode, secure dual-layered authentication, and native-feel interactions.

---

## 🌟 Core System Features

<div style="background-color: #e3f2fd; padding: 15px 20px; border-left: 5px solid #1976d2; border-radius: 6px; margin-bottom: 15px; color: #0d47a1;">
  <h4 style="margin: 0 0 5px 0;">🔒 Security & Multi-Tenancy (Account Verification)</h4>
  <p style="margin: 0; font-size: 0.95em;">Data is securely isolated using <code>OwnerId</code> context filtering. New accounts are protected via a mandatory SMTP-validated 6-digit OTP verification during onboarding.</p>
</div>

<div style="background-color: #fbe9e7; padding: 15px 20px; border-left: 5px solid #d84315; border-radius: 6px; margin-bottom: 15px; color: #bf360c;">
  <h4 style="margin: 0 0 5px 0;">🏪 Multi-Store Operations</h4>
  <p style="margin: 0; font-size: 0.95em;">Owners can register multiple stores securely with localized GST/License data, assigning staff to specific stores while maintaining a high-level centralized dashboard overview.</p>
</div>

<div style="background-color: #e8f5e9; padding: 15px 20px; border-left: 5px solid #388e3c; border-radius: 6px; margin-bottom: 15px; color: #1b5e20;">
  <h4 style="margin: 0 0 5px 0;">🧾 Smart Invoicing & WhatsApp Sharing</h4>
  <p style="margin: 0; font-size: 0.95em;">Dynamic form grid calculating Sub-Total, CGST, SGST, and Discount automatically. Once generated, instantly pull up the print dialogue or share a secure web-link via WhatsApp.</p>
</div>

<div style="background-color: #fff3e0; padding: 15px 20px; border-left: 5px solid #f57c00; border-radius: 6px; margin-bottom: 15px; color: #e65100;">
  <h4 style="margin: 0 0 5px 0;">💬 24/7 Admin Chat Panel</h4>
  <p style="margin: 0; font-size: 0.95em;">Store staff can reach out to administrators reliably via a floating Chat Panel that works seamlessly even on mobile devices.</p>
</div>

---

## 📸 Architectural Visuals & User Flow

Below is the seamless, chronological journey of a pharmacy owner accessing the platform, buying a subscription, and managing operations natively inside CaresPharma:

### Phase 1: Onboarding & Subscription
1. **Public Landing Interface**: Beautiful introductory graphics prompting users to "Simplify Your Inventory".
<br>![Landing Page](./assets/landing-page.jpg)

2. **Transparent SaaS Pricing**: Clean tier structure showing options (Basic, Enterprise, Premium, Standard).
<br>![Pricing Options](./assets/pricing-plans.jpg)

3. **Secure Sign Up Process**: Simple registration pipeline gathering basic setup credentials.
<br>![Sign Up Portal](./assets/sign-up.jpg)

### Phase 2: Authentication & Protection
4. **Native Sign-In Frame**: Elegant dark-themed credentials entry.
<br>![Sign In Details](./assets/sign-in.jpg)

5. **Account Verification**: Secure onboarding step requiring SMTP validated 6-digit OTP codes to confirm email ownership before payment.

6. **Secure Checkout Console**: PCI-compliant, 256-bit SSL encrypted invoice checkout screen confirming the active Enterprise plans.
<br>![Order Summary Checkout](./assets/checkout.jpg)

### Phase 3: Core Dashboard & Operations
7. **Comprehensive Dashboard**: Real-time sales graphs, product distribution charts, and critical stock notifications mapped nicely.
<br>![Dashboard Analytics](./assets/dashboard-overview.jpg)

8. **Store Node Management**: Modal allowing users to rapidly scale physical branches into the system (Capturing address, GST details instantly).
<br>![Add Store Workflow](./assets/add-store-modal.jpg)

9. **Live Support Panel**: Floating real-time "Support Assistant" widget ensuring operations never experience painful downtime.
<br>![Chat Support Interface](./assets/support-assistant.jpg)

### Phase 4: Financial Workflow (Billing & Tracking)
10. **Interactive Invoice Engine**: The core billing terminal. Built for massive throughput, features automatic taxation splits, custom item adjustments, and WhatsApp share bridges.
<br>![Invoice Engine](./assets/generate-invoice.jpg)

11. **Native Print Readiness (A4 Optimized)**: Pristine white, computer-generated visual mapped precisely for traditional receipt and full-scale paper printers.
<br>![Print Validated Format](./assets/invoice-print.jpg)

12. **Sales Analytical Grid**: End-of-day tabular tracking giving owners a rapid overview of due balances versus total generated wealth.
<br>![Sales Overview Chart](./assets/sales-history.jpg)

---

## 🛠️ Deep-Dive Technical Specs
Explore the technical details within our dedicated subsystem documentation:
- 🌐 [Frontend UI Documentation](./frontend-documentation.md)
- ⚙️ [Backend API Documentation](./backend-documentation.md)
- 🗄️ [Database Schema & Structure](./database-documentation.md)
