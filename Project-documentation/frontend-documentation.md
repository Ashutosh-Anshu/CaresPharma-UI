> [!NOTE]
> **To the Developer Cloning this Repo:** If you are reading this in VS Code, please press `Ctrl + Shift + V` (Windows) or `Cmd + Shift + V` (Mac) to activate **Markdown Preview Mode**. This will properly render all the premium colors, grids, and visual documentation structure!

<div style="background-image: linear-gradient(135deg, #FF6B6B 10%, #C0392B 100%); padding: 30px; border-radius: 12px; color: #ffffff; margin-bottom: 30px;">
  <h1 style="margin: 0 0 10px 0; font-size: 2.2em;">🎨 Frontend Documentation (UI)</h1>
  <p style="font-size: 1.1em; margin: 0; opacity: 0.9;">High-performance, Responsive Angular Setup optimized for speed and visual excellence.</p>
</div>

## 🌐 Technology Choices
- **Core Engine:** Angular Framework
- **State Management:** Reactive Services & RxJS
- **Styling Architecture:** Pure Modular CSS integrated seamlessly with CSS Custom Variables (enabling native theme switching).

---

## 📱 Component Blueprint (`/src/app/features/`)

The application is heavily modularized, separating functional areas into dedicated components:

<table style="width: 100%; border-collapse: collapse; margin-bottom: 25px;">
  <tr style="background-color: #f1f2f6; text-align: left;">
    <th style="padding: 12px; border-bottom: 2px solid #dfe4ea;">Module Area</th>
    <th style="padding: 12px; border-bottom: 2px solid #dfe4ea;">Responsibilities</th>
  </tr>
  <tr>
    <td style="padding: 12px; border-bottom: 1px solid #f1f2f6; font-weight: bold; color: #2f3542;">🔐 Auth</td>
    <td style="padding: 12px; border-bottom: 1px solid #f1f2f6;">Login handling, session storage, password visibility toggles, and beautifully designed account verification OTP forms.</td>
  </tr>
  <tr>
    <td style="padding: 12px; border-bottom: 1px solid #f1f2f6; font-weight: bold; color: #2f3542;">📊 Dashboard</td>
    <td style="padding: 12px; border-bottom: 1px solid #f1f2f6;">Aggregates insights. Displays 'Today's Sales', 'Low Stock Alerts', and dynamic Pie/Line charts.</td>
  </tr>
  <tr>
    <td style="padding: 12px; border-bottom: 1px solid #f1f2f6; font-weight: bold; color: #2f3542;">🧾 Invoice Generation</td>
    <td style="padding: 12px; border-bottom: 1px solid #f1f2f6;">Core operational form. Highly reactive inputs allowing dynamic row additions, live GST calculation, and one-click Print / WhatsApp share triggers.</td>
  </tr>
  <tr>
    <td style="padding: 12px; border-bottom: 1px solid #f1f2f6; font-weight: bold; color: #2f3542;">💬 Chat Support</td>
    <td style="padding: 12px; border-bottom: 1px solid #f1f2f6;">A floating mobile-responsive admin chat tool (found embedded via `super-admin/chat-panel`), strictly bound within safe viewports to prevent layout shifting.</td>
  </tr>
</table>

---

## 🌗 The Dark Mode Implementation

<div style="background-color: #2f3640; color: #dcdde1; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 5px solid #00a8ff;">
  <h3 style="color: #00a8ff; margin-top: 0;">Global Theming Consistency</h3>
  <p style="margin-bottom: 0;">
    The dashboard operates flawlessly in dark themes without compromising text visibility. By substituting hardcoded black colors with CSS variable maps (`var(--text-color)` and `var(--bg-card)`), modals, input text fields, and grid headers automatically invert and maintain extreme readability regardless of the encompassing theme context.
  </p>
</div>

---

## ⚡ UX Workflow: Invoice Generation Logic
> [!NOTE]
> Upon clicking **"Save"** in the Invoice screen, an automated chain is executed:
> 1. Database saves transaction natively via API.
> 2. Angular triggers the native `window.print()` functionality presenting the printable Invoice format.
> 3. Instantly after dialogue dismissal, the **"Share via WhatsApp"** UI button pops up linked to the `InvoiceShareToken`, concluding a hyper-efficient sales flow.
