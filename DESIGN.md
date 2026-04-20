# DESIGN.md - Trilhas Consenza Design System

## 1. Visual Theme & Atmosphere
**"Premium Nature & Community"**
The interface should feel organic yet precise. It uses a combination of deep forest greens (Emerald) and modern dark interfaces (Slate/Zinc) to create a high-end, reliable, and adventurous atmosphere. Fluidity is key: smooth transitions, subtle hover states, and glassmorphism on elevated surfaces.

## 2. Color Palette & Roles
| Role | Color Name | Hex | Usage |
|------|------------|-----|-------|
| Primary | Emerald 500 | `#10b981` | Primary actions, branding accents |
| Primary Hover | Emerald 600 | `#059669` | Hover states for primary buttons |
| Background | Zinc 950 | `#09090b` | Main background for Admin / Dark Mode |
| Surface | Zinc 900 | `#18181b` | Cards, Sidebar, elevated surfaces |
| Border | Zinc 800 | `#27272a` | Subtle dividers and component borders |
| Text Main | Slate 50 | `#f8fafc` | Primary text content |
| Text Muted | Slate 400 | `#94a3b8` | Secondary info, labels, placeholders |
| Success | Emerald 400 | `#34d399` | Success states, matched carpools |
| Danger | Rose 500 | `#f43f5e` | Error states, cancellations |

## 3. Typography Rules
- **Font Families**:
  - Headings: `Outfit` (sans-serif) - Modern, geometric, premium.
  - Body: `Inter` (sans-serif) - Highly legible, standard for modern UI.
- **Scale**:
  - `h1`: 2.5rem / 3rem (Desktop/Mobile) - Bold, tight letter-spacing (-0.02em).
  - `h2`: 2rem - Semibold.
  - `h3`: 1.25rem - Medium.
  - `Body`: 1rem / 1.5 (Line-height).
  - `Small`: 0.875rem (Labels, Muted info).

## 4. Component Stylings
- **Buttons**:
  - `Primary`: Solid Emerald 500, white text, 8px border-radius, subtle shadow.
  - `Secondary/Outline`: Transparent background, Zinc 800 border, hover background: Zinc 800.
  - `Ghost`: No border/background, hover background: Zinc 800.
- **Cards**:
  - Background: Zinc 900 (Admin) / White (Site Light Mode).
  - Border: 1px solid Zinc 800.
  - Radius: 12px.
  - Shadow: Very soft, large blur (0 10px 15px -3px rgba(0,0,0,0.1)).
- **Tabs**:
  - Underline style with Emerald 500 active state.
  - Fluid transition between states.

## 5. Layout Principles
- **Grid**: 12-column grid for the site. 
- **Sidebar**: Fixed 260px sidebar for the admin panel.
- **Spacing Scale**: 4px increments (4, 8, 12, 16, 24, 32, 48, 64).
- **Safe Zones**: Consistent 24px padding on mobile containers.

## 6. Depth & Elevation
- **Level 0**: Base background (Zinc 950).
- **Level 1**: Main cards/Sidebar (Zinc 900).
- **Level 2**: Modals/Popovers (Zinc 800 with glassmorphism `backdrop-filter: blur(12px)`).

## 7. Do's and Don'ts
- **DO**: Use whitespace generously to create a premium feel.
- **DO**: Use subtle gradients (Emerald 500 to 600) for large primary buttons.
- **DON'T**: Use pure black (#000) for backgrounds; use Zinc 950.
- **DON'T**: Use harsh borders; use Zinc 800 or semi-transparent whites.

## 8. Responsive Behavior
- **Desktop (1024px+)**: Full sidebar, multi-column grids.
- **Tablet (768px - 1023px)**: Collapsed sidebar (icons only), 2-column grids.
- **Mobile (<767px)**: Bottom navigation bar for admin, full-width cards.

## 9. Agent Prompt Guide
"Apply a premium dark-emerald aesthetic using Zinc 950 backgrounds and Emerald 500 accents. Focus on glassmorphism for overlays and use the Outfit font for headings. Keep the UI dense but breathable."
