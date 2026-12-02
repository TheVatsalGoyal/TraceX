# TraceX Design Handoff & Technical Specification
**Version:** 2.0 (Neutral & Clean)  
**Target Environment:** Federal Law Enforcement & Intelligence Desktop Web Application  
**Design System Reference:** `TraceX Neutral & Clean` (Token ID: `{{DATA:DESIGN_SYSTEM:DESIGN_SYSTEM_2}}`)  
**Compliance Standards:** Federal Rules of Evidence Rule 902(14) (Cryptographic Timestamping), FIPS-140-2 Level 3

---

## 1. Design Tokens & Styling Architecture

### 1.1 Color Palette
| Token Name | Hex / Value | Semantic Role |
| :--- | :--- | :--- |
| `surface-root` | `#0B0C0E` | Deep matte black root background / dark workspace base |
| `surface-card` | `#141619` | Elevated primary cards, modules, toolbars |
| `surface-elevated` | `#1D2024` | Modal dialogs, dropdowns, popovers, nested containers |
| `surface-highlight` | `rgba(255, 255, 255, 0.08)` | Active selections, hover fills, swimlane focus bands |
| `border-subtle` | `#2A2E35` | Standard structural dividers and internal layout grids |
| `border-contrast` | `#3B424D` | High-visibility perimeter card borders and panel frames |
| `text-primary` | `#F3F4F6` | Primary headers, values, active labels, high legibility |
| `text-secondary` | `#9CA3AF` | Supporting descriptions, column headers, meta labels |
| `text-muted` | `#6B7280` | Breadcrumbs, inactive timestamps, placeholder text |
| `action-primary-bg` | `#FFFFFF` | Solid monochrome action buttons (pure contrast) |
| `action-primary-text` | `#0B0C0E` | Text inside solid primary white action buttons |
| `action-hover` | `#E5E7EB` | Primary button hover state |
| `status-critical` | `#EF4444` | High risk, active warrants, seismic/telemetry alerts |
| `status-warning` | `#F59E0B` | In-transit funds, RF jamming anomalies, partial match |
| `status-success` | `#10B981` | Cryptographic seal verified, confirmed match, FRE compliant |

### 1.2 Typography & Scale
* **Primary UI Stack:** `Inter`, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif
* **Data & Monospace Stack:** `JetBrains Mono`, `SFMono-Regular`, Menlo, Monaco, Consolas, monospace
* **Display Hierarchy:**
  * **Page Title (H1):** `20px` (1.25rem) / Semi-bold (600) / Line Height: `28px`
  * **Section Header (H2):** `16px` (1.0rem) / Medium (500) / Line Height: `24px`
  * **Card / Module Header (H3):** `14px` (0.875rem) / Medium (500) / Line Height: `20px`
  * **Body / Standard UI:** `13px` (0.8125rem) / Regular (400) / Line Height: `20px`
  * **Data & Monospace Chips:** `11px` (0.6875rem) / Medium (500) / Letter Spacing: `0.02em`

### 1.3 Layout & Elevation
* **Outer Shell:** 64px Top Navigation Bar + 240px Persistent Left Filter/Case Sidebar.
* **Border Radii:**
  * Cards / Panels: `8px` (`rounded-lg`)
  * Buttons / Badges / Input Chips: `6px` (`rounded-md`)
  * Micro Tags / Indicators: `4px` (`rounded`)
* **Borders:** 1px solid `#3B424D` for card boundaries; 1px solid `#2A2E35` for inner dividers. Avoid heavy drop shadows to minimize eye fatigue during multi-hour investigations.

---

## 2. Master Screen Inventory & Route Directory

### Screen 1: Main Intelligence Dashboard (Enhanced Contrast)
* **Placeholder:** `{{DATA:SCREEN:SCREEN_15}}`
* **Shell ID:** `{{DATA:SHELL:SHELL_16}}`
* **Route:** `/workspace/overview`
* **Primary Components:**
  * **Case Workspace Header:** Severity index, cross-case alert ribbon, quick filter drawer.
  * **KPI Summary Grid:** 4 operational metrics (`Active Leads`, `High Confidence Overlaps`, `Persons Under Watch`, `Flagged Financials`).
  * **Executive Case Overlap Banner:** Natural-language correlation synopsis with dual CTAs (`Review Match Details`, `Merge Case Files`).
  * **Active Leads Feed:** Chronological multi-modality list with categorical badges (Financial, ANPR Cam, Border Notice).
  * **Persons of Interest Watchlist:** Monogram avatars, legal identity, syndicate monikers, FIR count.
  * **Synchronized Investigation Log:** Real-time UTC audit trail with SHA-256 evidence integrity links.

### Screen 2: Interactive Link Analysis
* **Placeholder:** `{{DATA:SCREEN:SCREEN_11}}`
* **Shell ID:** `{{DATA:SHELL:SHELL_12}}`
* **Route:** `/workspace/link-analysis`
* **Primary Components:**
  * **Topological Graph Canvas:** Multi-entity network visualization with node color-coding (Suspect Hubs, Shell Entities, Vehicles, Geofences).
  * **Graph Physics Controls:** Layout selector (Force-Directed, Hierarchical, Circular Radial), edge probability weight slider, time-range presets (7D, 30D, All).
  * **Interactive Entity Inspector Drawer:** Selected node profile (e.g., Apex Logistics LLC), beneficial ownership breakdown, proxy hierarchy, linked financial exposure ($18.4M).
  * **Timeline Runner Bar:** Temporal scrubber filtering active entities across the October 14–28 investigation window.

### Screen 3: Chronological Timeline & Sequence Analyzer
* **Placeholder:** `{{DATA:SCREEN:SCREEN_13}}`
* **Shell ID:** `{{DATA:SHELL:SHELL_14}}`
* **Route:** `/workspace/timeline`
* **Primary Components:**
  * **Playback & Velocity Controller:** Precision playback (1x, 5x, 24x), window bound selectors, synthetic model injection trigger.
  * **Multi-Case Swimlane Matrix:** Synchronized time tracks comparing active incident stream (#2024-ND-8891) with historical cold cases (#2021-TX-4102).
  * **Anomaly Banner:** Highlighted RF jamming blackout zone (32-minute window) with acoustic/frequency telemetry corroboration.
  * **Micro-Event Telemetry Inspector Table:** Sub-second UTC timestamps, GPS coordinates, raw hex payload verification, confidence indices, and direct exhibit links.

### Screen 4: Geospatial Crime Mapping & Route Tracker
* **Placeholder:** `{{DATA:SCREEN:SCREEN_7}}`
* **Shell ID:** `{{DATA:SHELL:SHELL_8}}`
* **Route:** `/workspace/geospatial`
* **Primary Components:**
  * **Tactical Cartography Engine:** Dark vectorized basemap with layer toggles (ANPR Plate Readers, Cell Azimuth Sectors, Crime Density Heatmap, Patrol Units).
  * **Spatial Intersection Telemetry Panel:** Co-location detector identifying 3 suspects within 200m radius of structure ignition.
  * **ANPR Camera Intercept Feed:** High-confidence (99.2%) optical plate recognition capture card with vehicle classification (Ford F-250 Super Duty) and owner registry.
  * **Reconnaissance Dispatch & BOLO:** Accelerated arson detection alert with one-click "Issue BOLO Broadcast" trigger.

### Screen 5: Modus Operandi (MO) Pattern Matcher
* **Placeholder:** `{{DATA:SCREEN:SCREEN_9}}`
* **Shell ID:** `{{DATA:SHELL:SHELL_10}}`
* **Route:** `/workspace/mo-matcher`
* **Primary Components:**
  * **Vector Dimension Filter Bar:** Weighted vector attributes (Breach Method 1.8x, RF Comms 1.5x, Arson 1.4x, PPE Spec, Loot Laundering).
  * **Dual Incident Forensic Comparison:** Active Metro Armored Depot Heist breakdown vs. Cold Case #2021-TX-4102 (Dallas Reserve Vault).
  * **Neural Signature Geometry Radar Chart:** 5-axis dimensional overlay comparing breach, RF suppression, vehicle arson, laundering, and operator discipline.
  * **Tactical Feature Correlation Matrix:** Cross-verification table across 6 forensic dimensions with categorical match indicators (Direct, Partial, Divergent).

### Screen 6: Communications & Financial Flow Ledger
* **Placeholder:** `{{DATA:SCREEN:SCREEN_3}}`
* **Shell ID:** `{{DATA:SHELL:SHELL_4}}`
* **Route:** `/workspace/financial-ledger`
* **Primary Components:**
  * **Multi-Hop Financial Topology Flow:** Directed flow diagram tracking $4.25M inflow across Source (Metro Vault Currency), Layer 1 Shells (Apex Logistics, Kestrel Marine Freight), OTC peel chains, and Gibraltar offshore destinations.
  * **CDR Matrix & Tower Handover Log:** Telephony intercept stream with UTC timestamps, IMEI/IMSI identifiers, and azimuth bearing.
  * **Live Title III Audio Intercept Player:** Waveform visualizer, target speaker voice ID verification (94.2%), authenticated transcript playback, and cryptographic SHA-256 evidence stamp.
  * **Emergency Seizure Action Bar:** Cross-reference Europol wire button and high-visibility "Issue Title III Emergency Seizure" CTA.

### Screen 7: Automated Case Brief & Dossier Generator
* **Placeholder:** `{{DATA:SCREEN:SCREEN_5}}`
* **Shell ID:** `{{DATA:SHELL:SHELL_6}}`
* **Route:** `/workspace/dossier`
* **Primary Components:**
  * **Court-Ready Legal Document Preview:** Formal indictment structure (U.S. District Court for the Southern District of New York, Case No. 24-CR-8891-SDNY) with predicate offenses (RICO 18 U.S.C. § 1962).
  * **Curated Evidence Module Organizer:** Reorderable chapter checklist (Topological Syndicate, Scientific MO, Physical ANPR Tracking, Telecom Records, Forfeiture Ledger).
  * **Prosecutorial & Cryptographic Seals:** FRE Rule 902(14) self-authenticating digital timestamp badge, YubiHSM2 hardware chain status, PGP signature verification block.
  * **Indictment Brief Action Bar:** "Generate Federal Indictment Brief", cryptographic evidence chain verification, and grand jury deck download (.ZIP).

---

## 3. Engineering & Component Handoff Guidelines

1. **Monochrome Action Pattern:**
   * All primary confirmation buttons must implement `#FFFFFF` fill with `#0B0C0E` text and `font-medium`.
   * Never inject blue, cyan, or purple accents into primary buttons; keep the interface neutral and calm.
2. **State & Badge Color Restrictions:**
   * Status colors (`#EF4444`, `#F59E0B`, `#10B981`) are restricted to alert chips, live pings, confidence pills, and warrant badges. They must never be applied to generic card backgrounds.
3. **Data Grid & Monospace Standards:**
   * Any entity identifier (FIR numbers, IMEI, IMSI, Bitcoin/Monero addresses, SHA-256 hashes, plate numbers, and UTC timestamps) must use `font-mono` (`JetBrains Mono`) with `tabular-nums` enabled for clean alignment across columns.
4. **Shell Navigation Persistence:**
   * The top app header and case metadata drawer remain static across page navigation. View state changes swap out only the dynamic inner canvas container.
