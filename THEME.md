# Project Theme & Layout Documentation

## Overview
This project uses a modern, clean design system with support for light and dark modes. The theme is built with CSS variables and Tailwind CSS for consistency across the application.

## Color Scheme

### Primary Colors
- **Primary**: `hsl(203.89, 88.28%, 53.14%)` - Bright blue (signature color)
- **Secondary**: `hsl(210, 25%, 7.84%)` - Dark gray/black
- **Destructive**: `hsl(356.30, 90.56%, 54.31%)` - Red (for errors and warnings)

### Light Mode Colors
- **Background**: `hsl(0, 0%, 100%)` - White
- **Foreground**: `hsl(210, 25%, 7.84%)` - Dark gray text
- **Card**: `hsl(180, 6.67%, 97.06%)` - Light gray
- **Muted**: `hsl(240, 1.96%, 90%)` - Muted gray
- **Accent**: `hsl(211.58, 51.35%, 92.75%)` - Light blue
- **Border**: `hsl(201.43, 30.43%, 90.98%)` - Light border gray
- **Input**: `hsl(200, 23.08%, 97.45%)` - Input background

### Dark Mode Colors
- **Background**: `hsl(0, 0%, 0%)` - Black
- **Foreground**: `hsl(200, 6.67%, 91.18%)` - Light gray text
- **Card**: `hsl(228, 9.80%, 10%)` - Dark gray
- **Secondary**: `hsl(195, 15.38%, 94.90%)` - Light gray (changes from dark in light mode)
- **Muted**: `hsl(0, 0%, 9.41%)` - Dark muted
- **Accent**: `hsl(205.71, 70%, 7.84%)` - Dark blue
- **Border**: `hsl(210, 5.26%, 14.90%)` - Dark border
- **Input**: `hsl(207.69, 27.66%, 18.43%)` - Dark input background

### Chart Colors
- **Chart 1**: `hsl(203.89, 88.28%, 53.14%)` - Primary blue
- **Chart 2**: `hsl(159.78, 100%, 36.08%)` - Green
- **Chart 3**: `hsl(42.03, 92.83%, 56.27%)` - Yellow/Gold
- **Chart 4**: `hsl(147.14, 78.50%, 41.96%)` - Emerald
- **Chart 5**: `hsl(341.49, 75.20%, 50.98%)` - Pink

## Typography

### Font Families
- **Sans-serif** (Primary): Open Sans, sans-serif
- **Serif**: Georgia, serif
- **Monospace**: Menlo, monospace

### Usage
- Body text and UI: Sans-serif (Open Sans)
- Headings: Can use either Sans-serif or Serif depending on design preference
- Code blocks: Monospace (Menlo)

## Design Style

### Border Radius
- **Base radius**: `1.3rem` (generous rounded corners)
- **Large**: `1.3rem` (var(--radius))
- **Medium**: `calc(var(--radius) - 2px)` (~1.18rem)
- **Small**: `calc(var(--radius) - 4px)` (~1.05rem)

### Design Characteristics
- Modern, clean aesthetic
- Friendly and approachable (rounded corners)
- Professional appearance
- Consistent spacing and visual hierarchy

## Theme Implementation

### File Locations
1. **Color Variables**: `client/src/index.css`
   - Defines all CSS custom properties
   - Includes both `:root` (light mode) and `.dark` (dark mode) classes

2. **Tailwind Configuration**: `tailwind.config.ts`
   - Maps CSS variables to Tailwind utilities
   - Configures dark mode as `["class"]`
   - Extends default theme with custom colors and fonts

3. **Theme Context**: `client/src/contexts/theme-context.tsx`
   - Manages theme state (light/dark)
   - Persists theme preference in localStorage
   - Toggles `.dark` class on document root

### How Theme Switching Works
1. User toggles theme via `toggleTheme()` function
2. Theme state updates in React context
3. `.dark` class is added/removed from `<html>` element
4. CSS variables automatically switch to dark mode values
5. Preference is saved to localStorage for persistence

## Layout Guidelines

### Component Styling
- Use Tailwind CSS utilities that reference CSS variables
- Example: `bg-background text-foreground`
- For dark mode: Tailwind automatically applies dark mode styles based on `.dark` class

### Responsive Design
- Mobile-first approach
- Use Tailwind's responsive prefixes (`sm:`, `md:`, `lg:`, `xl:`, `2xl:`)
- Ensure touch-friendly targets (minimum 44px tap areas)

### Accessibility
- Maintain WCAG AA contrast ratios
- Support keyboard navigation
- Use semantic HTML elements
- Include ARIA labels where appropriate

## Customization

### To Change Theme Colors
1. Edit color values in `client/src/index.css`
2. Update both `:root` and `.dark` sections
3. Use HSL format: `hsl(hue, saturation%, lightness%)`
4. Colors will automatically propagate through Tailwind utilities

### To Change Fonts
1. Edit font family variables in `client/src/index.css`
2. Update `--font-sans`, `--font-serif`, or `--font-mono`
3. Ensure fonts are loaded (via CDN or local files)

### To Change Border Radius
1. Edit `--radius` variable in `client/src/index.css`
2. Update from `1.3rem` to desired value
3. All border radius utilities will update proportionally

## Best Practices

### Consistency
- Always use theme variables instead of hardcoded colors
- Use the established spacing scale
- Follow the existing component patterns

### Performance
- Theme variables are loaded at page load (no flicker)
- Dark mode preference is cached in localStorage
- CSS variables enable instant theme switching

### Maintenance
- All theme values are centralized in `index.css`
- Single source of truth for design tokens
- Easy to update and maintain consistency
