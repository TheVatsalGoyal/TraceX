---
name: TraceX Neutral & Clean
colors:
  surface: '#0B0C0E'
  surface-dim: '#0B0C0E'
  surface-bright: '#1D2024'
  surface-container-lowest: '#0B0C0E'
  surface-container-low: '#141619'
  surface-container: '#141619'
  surface-container-high: '#1D2024'
  surface-container-highest: '#2A2E35'
  primary: '#FFFFFF'
  on-primary: '#0B0C0E'
  primary-container: '#1D2024'
  on-primary-container: '#F3F4F6'
  secondary: '#9CA3AF'
  on-secondary: '#0B0C0E'
  secondary-container: '#1D2024'
  on-secondary-container: '#F3F4F6'
  tertiary: '#9CA3AF'
  on-tertiary: '#0B0C0E'
  error: '#EF4444'
  on-error: '#FFFFFF'
  error-container: '#2A1515'
  on-error-container: '#EF4444'
  outline: '#2A2E35'
  outline-variant: '#1D2024'
  background: '#0B0C0E'
  on-background: '#F3F4F6'
  on-surface: '#F3F4F6'
  on-surface-variant: '#9CA3AF'
  inverse-surface: '#F3F4F6'
  inverse-on-surface: '#0B0C0E'
  inverse-primary: '#0B0C0E'
  surface-tint: '#c6c6c7'
  tertiary-container: '#dce3f0'
  on-tertiary-container: '#5e6570'
  primary-fixed: '#e2e2e2'
  primary-fixed-dim: '#c6c6c7'
  on-primary-fixed: '#1a1c1c'
  on-primary-fixed-variant: '#454747'
  secondary-fixed: '#dce3f0'
  secondary-fixed-dim: '#c0c7d3'
  on-secondary-fixed: '#151c25'
  on-secondary-fixed-variant: '#404752'
  tertiary-fixed: '#dce3f0'
  tertiary-fixed-dim: '#c0c7d3'
  on-tertiary-fixed: '#151c25'
  on-tertiary-fixed-variant: '#404752'
  surface-variant: '#343537'
  surface-root: '#0B0C0E'
  surface-card: '#141619'
  surface-elevated: '#1D2024'
  border-subtle: '#2A2E35'
  text-primary: '#F3F4F6'
  text-secondary: '#9CA3AF'
  text-muted: '#6B7280'
  status-critical: '#EF4444'
  status-warning: '#F59E0B'
  status-success: '#10B981'
typography:
  font-family:
    sans: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
    mono: JetBrains Mono, monospace
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  headline-sm:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
  title-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  body-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-desktop: 1.25rem
  margin: 1rem
  margin-desktop: 1.5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.25rem
---

# TraceX Design System (Neutral & Clean)

## Overview
TraceX is a high-focus investigative workspace. The design avoids excessive color noise and heavy blue branding, relying instead on a sophisticated neutral scale (deep blacks, rich charcoals, and clean whites) with high legibility and calm ergonomics.

## 1. Color Palette (Neutral & Minimal)
### Base & Neutrals (Dark Theme Default)
- **Background Root:** `#0B0C0E` (Deep matte black/charcoal — soft on the eyes)
- **Surface / Card Background:** `#141619` (Slightly elevated dark surface)
- **Elevated Modals / Dropdowns:** `#1D2024` (Distinct layering tier)
- **Borders & Dividers:** `#2A2E35` (Clean, subtle boundaries)

### Typography Colors
- **Primary Text:** `#F3F4F6` (Crisp off-white)
- **Secondary / Supporting Text:** `#9CA3AF` (Balanced mid-gray)
- **Muted / Placeholder:** `#6B7280` (Low-distraction text)

### Brand & Interactive Accents (Monochrome Primary)
- **Primary Action / Focus:** `#FFFFFF` (Pure white fill with dark text for maximum clarity and contrast)
- **Action Hover:** `#E5E7EB` (Subtle dimming on hover)
- **Active Selection State:** `rgba(255, 255, 255, 0.08)` (Subtle white translucent highlight)

### Status & Feedback Accents (Used Sparingly)
- **Critical / Risk Alert:** `#EF4444` (Muted red for high-risk flags)
- **Warning / Notice:** `#F59E0B` (Amber for anomalies)
- **Success / Verified Match:** `#10B981` (Emerald for confirmed cross-references)
- **Informational Badge:** `#9CA3AF` (Neutral gray pill tag)

## 2. Typography
### Font Stacks
- **UI, Headings & Body Font:** Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
- **Alphanumeric Data (FIR IDs, Plates, Timestamps):** JetBrains Mono, monospace

### Scale & Hierarchy
- **Page Title:** 20px / Semi-bold / Line-height: 28px
- **Section Heading (H2):** 16px / Medium / Line-height: 24px
- **Card Title (H3):** 14px / Medium / Line-height: 20px
- **Body Text:** 13px / Regular / Line-height: 20px
- **Metadata / Badges:** 11px / Medium / Monospace

## 3. Layout & Spacing Principles
- **Generous Spacing:** Comfortable padding (`p-4` to `p-5`) so UI elements never feel cramped.
- **Card Radius:** `8px` (`rounded-lg`) for cards and panels.
- **Subtle Boundaries:** Clean 1px borders (`#2A2E35`) rather than heavy drop shadows to structure the layout.

## 4. Component Usability Guidelines
### Buttons & Actions
- **Primary Buttons:** Solid white (`#FFFFFF`) background with dark charcoal text (`#0B0C0E`), rounded 6px, medium weight.
- **Secondary Buttons:** Transparent background with a 1px border (`#2A2E35`), text in `#F3F4F6`, hover background (`#1D2024`).
- **Icon Buttons:** Clean, minimalist icons with tooltips on hover.