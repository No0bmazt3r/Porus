# Logo & Integration Icon Redesign Specification

## 1. The Problem
The current attempt to convert brand logos into "black and white lines" (outline style) has resulted in an inconsistent and "unprofessional" look. While the goal was to match the aesthetic of the GitHub and Docker icons, the manual conversion of solid brand shapes into thin wireframes has caused several issues:

*   **Loss of Brand Identity:** Icons like YouTube, Instagram, and Facebook rely on solid shapes and specific proportions. Turning their outer edges into thin 2px strokes makes them look "hollow" and harder to recognize at a glance.
*   **Path Mangling:** Many official brand SVGs are designed as solid "fills". Applying a `stroke` to these paths often creates "double lines" (outlining both the inner and outer edge of a shape) or clunky intersections.
*   **Inconsistent Weights:** Professional outline icons (like those from Tabler or Lucide) are hand-optimized so that every line feels intentional. Our current manual conversion feels like a "wireframe" of a solid object rather than a native line-art icon.

---

## 2. Implementation History

### Phase 1: Original (Solid & Colored)
In this version, icons used their official brand colors and often included a background container.
*   **Style:** `fill="#BRAND_COLOR"`, `<rect>` backgrounds, `<linearGradient>` for Instagram.
*   **Pros:** High brand recognition, vibrant.
*   **Cons:** Clutters the UI, doesn't respect Dark/Light mode theme colors, inconsistent with the minimalist "lined" aesthetic of the rest of the dashboard.

**Example (Instagram Before):**
```tsx
<rect x='2' y='2' width='20' height='20' rx='6' ry='6' fill='url(#ig-grad)' />
<circle cx='12' cy='12' r='4.5' stroke='#fff' />
```

### Phase 2: Current (Manual Outline Attempt)
I attempted to strip colors and apply `stroke="currentColor"` and `fill="none"`.
*   **Style:** `strokeWidth="2"`, `stroke="currentColor"`, `fill="none"`.
*   **Pros:** Perfectly matches the theme color (Black/White), minimal.
*   **Cons:** "Sketchy" appearance, inconsistent line joins, some icons look "broken" because they weren't designed to be rendered as strokes.

**Example (Instagram Current):**
```tsx
<rect x='2' y='2' width='20' height='20' rx='5' />
<circle cx='12' cy='12' r='4' />
<circle cx='17.5' cy='6.5' r='0.5' fill='currentColor' />
```

---

## 3. New Requirements
The objective is to achieve a "Professional Lined Aesthetic" that looks as high-quality as the GitHub or Docker icons.

### Key Standards:
1.  **Single-Path Line Art:** Icons should be sourced from professional line-art libraries (e.g., **Tabler Icons**, **Lucide**, or **Simple Icons Outlines**) rather than converted from solid logos.
2.  **Stroke Consistency:** All icons must use a uniform `stroke-width` (defaulting to `2`) and `stroke-linecap="round"`.
3.  **Monochrome Theme Support:** 
    *   **Light Mode:** Icons must be pure black or dark gray (`text-foreground`).
    *   **Dark Mode:** Icons must be pure white or light gray.
    *   *Implementation:* Use `stroke="currentColor"` to ensure automatic switching.
4.  **No Backgrounds:** No `<rect>` or circles behind the icons; the icon itself should provide the shape.
5.  **Optical Centering:** Each icon must be centered within its 24x24 viewBox to ensure they align perfectly in the integration grid.

### Success Criteria:
The Integration page should feel like a cohesive set of "technical drawings" rather than a collection of modified marketing logos.
