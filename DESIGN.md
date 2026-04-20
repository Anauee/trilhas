# Visual Redesign: White 3D (Claymorphism)

## Atmosphere & Mood
A clean, premium, and friendly aesthetic inspired by modern SaaS and 3D design trends. The interface should feel like it's made of soft, tactile materials with significant depth.

## Color Palette
- **Background**: `#F0F2F5` (Soft off-white)
- **Surface**: `#FFFFFF` (Pure white)
- **Primary**: `#10B981` (Emerald Green - 3D Glossy)
- **Shadows**:
  - `Outer`: `rgba(0, 0, 0, 0.05)` (Soft ambient)
  - `Inner`: `rgba(255, 255, 255, 0.8)` (Highlight)
- **Text**:
  - `Heading`: `#1E293B` (Slate 800)
  - `Body`: `#475569` (Slate 600)

## Design Tokens
- **Border Radius**: `24px` (Large/Soft)
- **Shadows (3D)**:
  - `Level 1`: `8px 8px 16px #d1d9e6, -8px -8px 16px #ffffff` (Neumorphic)
  - `Level 2`: `12px 12px 24px #d1d9e6, -12px -12px 24px #ffffff`
- **Transitions**: `0.3s cubic-bezier(0.34, 1.56, 0.64, 1)` (Bouncy/Elastic)

## Component Styling
- **Cards**: Soft floating surfaces with double shadows.
- **Buttons**:
  - `Default`: Floating effect, scale up on hover.
  - `Active`: "Pressed" look using `inset` shadows.
- **Modals**: High elevation, backdrop blur (Glassmorphism).

## Layout
- Increased whitespace (more "breathable").
- Centered, monumental typography for headings.
