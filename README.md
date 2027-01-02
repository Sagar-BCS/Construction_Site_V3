# BuildCore V3 — Construction Site Operations & Fleet Management Platform

![Angular](https://img.shields.io/badge/Angular-22.3%20Zoneless-dd0031?style=flat-square&logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06b6d4?style=flat-square&logo=tailwindcss)
![Vitest](https://img.shields.io/badge/Tested%20with-Vitest%20%2B%20Playwright-6e9f18?style=flat-square)
![Backend](https://img.shields.io/badge/Backend-.NET%2010%20%2B%20SQL%202012-512bd4?style=flat-square&logo=dotnet)

**BuildCore V3** is a speed-first, role-adaptive **Construction Site & Field Operations Management** web application built with **Zoneless Angular 22**, designed for real jobsite ergonomics—daylight readability, fast mobile clock-ins, multi-site workforce & contractor oversight, hour-meter machinery billing with diesel debit settlements, UPI-verified expense approvals, salary slips, and material stock control.

> **Version 3 Upgrade:** This repository is the next-generation **V3 Frontend** evolving from the original **V1** platform ([V1 Frontend](https://github.com/Sagar-BCS/Construction_Site_Frontend) · [V1 Backend](https://github.com/Sagar-BCS/Construction_Site_BackEnd)) and the **V2** Material UI migration ([V2 Frontend](https://github.com/Sagar-BCS/Construction_Site_Frontend_MatUI)). It pairs with the dedicated **V3 Backend** repository **[Construction_Site_BackEnd_V2](https://github.com/Sagar-BCS/Construction_Site_BackEnd_V2)** (`Site_Api_V2` — `.NET 10 LTS` + MS SQL Server 2012 SSDT).

---

## Project Evolution (`V1 → V2 → V3`)

| Generation | Frontend | Backend & Database | Key Focus |
|---|---|---|---|
| **V1** | [Construction_Site_Frontend](https://github.com/Sagar-BCS/Construction_Site_Frontend) *(Angular `NgModule` + Bootstrap 5)* | [Construction_Site_BackEnd](https://github.com/Sagar-BCS/Construction_Site_BackEnd) *(ASP.NET Core 8 + SQL Server 2012)* | Initial end-to-end site operations MVP |
| **V2** | [Construction_Site_Frontend_MatUI](https://github.com/Sagar-BCS/Construction_Site_Frontend_MatUI) *(Angular 19.2 Standalone + Material 19 + Tailwind v4)* | ASP.NET Core 8 | Standalone migration, Material M3 UI, Zod schemas, 303 unit tests |
| **V3 Frontend (This Repo)** | [Construction_Site_V3](https://github.com/Sagar-BCS/Construction_Site_V3) *(Angular 22.3 Zoneless + Signals + `@angular/aria` + Tailwind v4 + minimal Material)* | [Construction_Site_BackEnd_V2](https://github.com/Sagar-BCS/Construction_Site_BackEnd_V2) *(`.NET 10 LTS` + SSDT `Sql110`)* | **Sub-125 KB initial transfer, zero `zone.js`, Signal Forms, field-first UX** |
| **V3 Backend (Separate Repo)** | Pairs with [Construction_Site_V3](https://github.com/Sagar-BCS/Construction_Site_V3) | **[Construction_Site_BackEnd_V2](https://github.com/Sagar-BCS/Construction_Site_BackEnd_V2)** *(`Site_Api_V2`: .NET 10 LTS + VS 2026 SSDT `Sql110` for SQL Server 2012 + xUnit)* | **Cohesive domain controllers, RFC 9457 `ProblemDetails`, Scalar + Swagger, SARGable SQL 2012 queries** |

---

## Why V3 Was Built (Engineering Highlights)

1. **Speed-First Zoneless Runtime:**
   - Drops `zone.js` and `@angular/animations` completely; UI updates run strictly through Angular Signals (`signal`, `computed`, `linkedSignal`), keeping the verified `CP0.3` production initial bundle at **`431.10 kB` raw (`104.73 kB` est. transfer)**—less than half of V2's `1.22 MB` initial load.
2. **Zero-Waste Code Splitting & On-Demand Assets:**
   - Uses `NetworkAwarePreloadingStrategy` (pauses background preloading on `2G` / `Save-Data` jobsite cellular connections), `@defer` blocks for heavy Chart.js visualizations and PDF viewers, tree-shaken `@lucide/angular` inline SVGs, and lazy `import('exceljs')` on export click (`0 KB` upfront).
   - Separate `DevLoginComponent` and `ProdLoginComponent` wired via build-time `fileReplacements` so development quick-fill buttons are **completely tree-shaken out of production `dist/`**.
3. **Hybrid Accessible UI (`@angular/aria` + `@angular/cdk` + Tailwind v4 + Minimal Material):**
   - Uses headless `@angular/aria` primitives (`toolbar`, `listbox`, tabs) styled directly with Tailwind CSS v4 for compact operational density, while keeping Angular Material strictly where it shines (`MatDatepicker`, `MatDialog`, `MatTable`).
4. **Signal-First Forms & Non-Duplicate Error UX:**
   - Built with Angular 22 **Signal Forms** (`@angular/forms/signals`), keeping submit buttons clickable to surface field errors immediately, rendering inline `role="alert"` banners on API failure without duplicate snackbar toasts, and preserving full light-first outdoor contrast plus a `.dark` theme toggle and `Compact` / `Normal` / `Spacious` density modes.
5. **Hardened `.NET 10` + MS SQL Server 2012 Backend (`Site_Api_V2`):**
   - Paired with cohesive domain controllers, RFC 9457 `ProblemDetails`, Scalar (`/scalar`) & Swagger (`/swagger`) OpenAPI docs, `Pbkdf2` + `FixedTimeEquals` password hashing, auth-gated file storage outside `wwwroot`, SARGable SQL 2012 queries (`CompatibilityLevel 110`), and VS 2026 SSDT `.sqlproj` schema management.

---

## Domain Capabilities & Role Matrix

| Role | Operational Capabilities |
|---|---|
| **`SuperAdmin`** | Full platform governance, user lifecycle, sites & assignments, contractors, machinery fleet/rates, approvals, reports, payslips, stock catalog |
| **`Admin`** | Site CRUD, user/worker assignments (max 1 Supervisor & max 1 Manager per site), workforce KYC, machinery management, expense & stock approvals, payslip uploads |
| **`Manager`** | Multi-site dashboard KPIs, team attendance details, work schedules, expense & stock approvals, machinery settlement reports, salary slip uploads |
| **`Supervisor`** | Assigned site command center, daily 1-tap attendance clock-in/out, shift schedules & presets, worker logs, machinery start/end/idle/transfer logs, expenses, stock requests & usage logs |
| **`Employee`** | Assigned site summary, daily clock-in/out, personal attendance report & calendar heatmap, expense submission with receipt/UPI proof, personal salary slips |

---

## Architecture & Tech Stack

- **Frontend:** Angular `22.3.3` (Zoneless, Pure CSR, `ChangeDetectionStrategy.OnPush`, Signal Forms, `httpResource` + `HttpClient`)
- **UI & Styling:** `@angular/aria`, `@angular/cdk`, Tailwind CSS `v4.1`, minimal `@angular/material`, `@lucide/angular`
- **Testing & QA:** Vitest (`ng test`), Playwright (`1280x800` desktop & `375x812` mobile visual + interactive gates)
- **Backend:** ASP.NET Core `.NET 10.0` (`Site_Api_V2`) with EF Core 10 (`UseCompatibilityLevel(110)`), JWT Bearer auth, Scalar + Swagger UI
- **Database:** MS SQL Server 2012 managed via Visual Studio 2026 SSDT `.sqlproj` (`Sql110`)

---

## Implementation Status (Component-Based Checkpoints)

BuildCore V3 is being delivered incrementally across small, verified component checkpoints:

- **Completed & Verified:**
  - `CP0.1` SSDT `Sql110` Database Project & `Site_Api_V2` `.NET 10` Core Infrastructure
  - `CP0.2` Hardened JWT Auth (`401`/`403` `ProblemDetails`, `change-password`) & Exact Role-Filtered Menu API (`14/14` backend tests passing)
  - `CP0.3` Angular `22.3.3` Zoneless Bootstrap, Auth Core, and Dev/Prod Signal-Form Login UI (`15/15` Vitest tests + Playwright desktop/mobile verified)
  - `CP1.1` Sites & Assignments SSDT Schema + `SitesController` (enforcing max `1` Supervisor & max `1` Manager per site while supporting multi-site Managers, `17/17` backend tests passing)
  - `CP1.4` Dashboard Summary, 3-Day Shift Schedule & SQL-Backed `WorkSchedulePresets` API (`22/22` backend tests passing)
  - `CP0.4` Dynamic App Shell (`Sidebar`, `Header`, `Breadcrumb`, `Ctrl+K` Command Palette, Mobile Sticky Bottom Bar `51px` targets, Light/Dark & `Compact`/`Normal`/`Spacious` Density Toggle, Shared UI Primitives; `27/27` Vitest tests + Playwright verified)
  - `CP0.5` Functional Settings (`Profile`, `Preferences` w/ persisted `dateFormat` + `appDate` pipe, `Security` Change Password Signal Form; `32/32` Vitest tests + Playwright verified)
  - `CP2.1` Backend Attendance & Calendar Heatmap API (`26/26` xUnit tests passing)
  - `CP1.2` Sites List (`/sites`), Site Detail Tabs (`/sites/:id`), and Signal-Form Create/Edit Dialog (`36/36` Vitest tests + Playwright desktop/mobile verified)
  - `CP2.4` Backend Workforce Schema & API (`Users`, `Workers` w/ KYC Documents, `Subcategories`, `Contractors`; `30/30` xUnit tests passing)
  - `CP1.3` Dual-List Site Assignment Dialogs (`SiteUserAssignmentDialogComponent` w/ max-1 Supervisor & max-1 Manager guardrails, `SiteWorkerAssignmentDialogComponent`; `39/39` Vitest tests + Playwright desktop/mobile verified)
  - `CP3.1` Backend Machinery Catalog, Types (`DELETE /types/{id}` 409 guard), Billing Config (`Hourly`/`Daily`/`FixedMonthly`, `DeductDiesel`) & Hybrid Dev Seed (`34/34` xUnit tests passing)
  - `CP1.5` Role-Adaptive Dashboard (`/dashboard`, `@boundary` isolation, 0-KB SVG KPIs, 3-Day Schedule & SQL Presets CRUD; `44/44` Vitest tests + Playwright desktop/mobile verified)
  - `CP3.3` Backend Machinery Logs (`Working`/`Idle`/`NoWork`/`Transfer`), Diesel Cost & Settlement Adjustments API + Dev Seed (`38/38` xUnit tests passing)
- **Next Up (`CP2.2` → `CP5.3`):**
  - Attendance Clock-In, `@defer` Chart.js Reports, Calendar Heatmap & Workforce/Contractor/KYC Document Management (`CP2.2`–`CP2.7`)
  - Machinery Meter-Difference Logbook (`Working`/`Idle`/`No Work`/`Transfer`), Exact Diesel Cost/Debit & Settlement Reports + Excel Export (`CP3.1`–`CP3.5`)
  - Expenses w/ Numeric Amount & Split-Screen Receipt Approval + Salary Slip Upload/Viewer (`CP4.1`–`CP4.4`)
  - Rebuilt Site Stocks Catalog, Requests, Approvals & Usage Movement Logs (`CP5.1`–`CP5.3`)
  - Task/Work Board (`CP-DEFERRED.0` — awaiting interactive visual prototype selection)

---

## Getting Started

### Prerequisites
- **Node.js:** `v26.15.0` (or `v22.22.3+` / `v24.15.0+`) and `npm 11.21+`
- **Angular CLI:** `22.3.x`
- **Backend API:** Running instance of `Site_Api_V2` (`http://localhost:5081` in development / `https://localhost:7192`)

### Install & Run Locally
```powershell
npm install
npx ng serve --port 4300
```
*(If a legacy global `node` shim in `AppData\Roaming\npm` shadows your system Node, invoke `"C:\Program Files\nodejs\node.exe" "node_modules\@angular\cli\bin\ng.js" serve --port 4300` or remove the global shim via `npm uninstall -g node`.)*

### Build & Run Tests
```powershell
# Production build (Dev quick-fill component is automatically excluded)
npx ng build

# Unit & component tests (Vitest)
npx ng test --watch=false
```

---

## Project Structure

```text
src/app/
├── core/
│   ├── auth/            # AuthService, TokenService, guards, authInterceptor
│   ├── config/          # MenuService (httpResource), PreferencesService, NetworkAwarePreloadingStrategy
│   ├── http/            # ApiService, errorInterceptor, GlobalErrorHandler, NotificationService
│   └── models/          # Typed DTOs (auth, menu, preferences)
├── layout/
│   ├── app-layout/      # Responsive shell + lazy Cmd+K command palette
│   ├── sidebar/         # Collapsible rail + mobile slide-over drawer
│   ├── header/          # Breadcrumb, density/theme controls, account menu
│   ├── command-palette/ # Keyboard quick-jump palette
│   └── mobile-bottom-bar/
├── shared/ui/           # ConfirmDialog, StatusBadge, EmptyState, Pagination, FileViewer
├── features/
│   ├── auth/            # DevLoginComponent (dev-only) & ProdLoginComponent + Signal Forms
│   ├── dashboard/       # Role-adaptive dashboard
│   └── errors/          # Unauthorized & 404 pages
├── app.config.ts
└── app.routes.ts
```
