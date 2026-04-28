# ColabSphere Theme Guide

## Overview
ColabSphere uses a clean, GitHub-inspired monochrome design system. The theme is minimal and professional, focusing on pure dark and light modes without colorful accents.

## Design Philosophy
- **Minimal & Clean**: GitHub-style aesthetic with no unnecessary colors
- **Pure Contrast**: Complete dark mode and complete light mode
- **Professional**: Tech-focused, developer-friendly interface
- **Monochrome**: Grayscale only, no color mixing

## Color Palette

### Light Mode
```css
Background:     hsl(0 0% 100%)  /* Pure White */
Foreground:     hsl(0 0% 9%)    /* Almost Black */
Card:           hsl(0 0% 100%)  /* White */
Border:         hsl(0 0% 90%)   /* Light Gray */
Secondary:      hsl(0 0% 96%)   /* Very Light Gray */
Muted:          hsl(0 0% 45%)   /* Medium Gray */
Primary:        hsl(0 0% 9%)    /* Dark (for buttons) */
```

### Dark Mode (Default)
```css
Background:     hsl(0 0% 8%)    /* Very Dark Gray */
Foreground:     hsl(0 0% 98%)   /* Off White */
Card:           hsl(0 0% 12%)   /* Dark Gray */
Border:         hsl(0 0% 20%)   /* Medium Dark Gray */
Secondary:      hsl(0 0% 15%)   /* Dark Gray */
Muted:          hsl(0 0% 65%)   /* Light Gray */
Primary:        hsl(0 0% 98%)   /* Light (for buttons) */
```

## Typography

### Font Families
- **Headings**: Sora (Display font)
- **Body**: Inter (Sans-serif)
- **Code**: JetBrains Mono (Monospace)

### Font Weights
- Light: 300
- Regular: 400
- Medium: 500
- Semibold: 600
- Bold: 700
- Extrabold: 800

## Components

### Buttons
- Primary: Dark background in light mode, light background in dark mode
- Outline: Transparent with border
- Ghost: Transparent, shows background on hover
- All buttons use subtle shadows, no color gradients
- No colorful hover effects

### Cards
- Clean borders with subtle shadows
- Consistent padding and rounded corners
- Hover states with slight elevation
- No glassmorphism color tints

### Badges
- Monochrome with subtle backgrounds
- No colorful accents
- Clear hierarchy through opacity

## Shadows
- Subtle and minimal
- No colored shadows
- Consistent elevation system
- Stronger in dark mode for depth

## Usage Guidelines

### DO
✓ Use grayscale colors exclusively
✓ Maintain high contrast for readability
✓ Keep designs minimal and clean
✓ Use subtle shadows for depth
✓ Follow GitHub's design patterns

### DON'T
✗ Add colorful gradients or accents
✗ Use bright, saturated colors (teal, emerald, pink, etc.)
✗ Mix multiple color schemes
✗ Over-complicate the design
✗ Use colored text or backgrounds

## Accessibility
- WCAG AA compliant contrast ratios
- Clear focus states
- Readable text sizes
- Proper semantic HTML
- High contrast in both modes

## Dark Mode
- Default theme for tech enthusiasts
- Pure dark backgrounds (#141414)
- High contrast white text (#FAFAFA)
- Subtle gray UI elements
- No colored accents

## Theme Toggle
- Located in header (desktop and mobile)
- Sun icon for light mode
- Moon icon for dark mode
- Smooth transitions between themes
- Persists user preference

## Browser Support
- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Mobile browsers: Full support
