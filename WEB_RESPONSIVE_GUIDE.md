# EduSphere Responsive Web Guide

This guide documents the responsive breakpoints and mobile upgrades applied to the existing React + Vite web app (`edusphere\`).

## Breakpoints Implemented
| Device Tier | Width Range | Layout Behavior |
| --- | --- | --- |
| Small mobile | `320px – 480px` | Single-column steps & CTAs, compact 2-column metrics, icon-only language & logout, bottom nav |
| Large mobile | `481px – 767px` | Mobile bottom navigation bar (`Overview`, `Explore`, `AI Tutor`, `Progress`, `Menu`), expandable search bar, full-width AI Tutor (`100dvh`), stacked modal footers |
| Tablet | `768px – 1023px` | Collapsible sidebar drawer, 2-column course/challenge/metric grids (all course cards visible) |
| Desktop | `1024px – 1439px` | Persistent sidebar, sticky topbar with inline `⌘ K` search, multi-column grids |
| Large desktop | `1440px+` | Centered `1440px` max content container with expanded 3-column spacing |

## Key Responsive Fixes Applied
1. **Mobile Bottom Navigation Bar** (`<= 767px`) with `env(safe-area-inset-bottom)` support for notched phones.
2. **Expandable Mobile Search Bar** so phone users can search courses and challenges directly.
3. **Fixed hidden course card bug** where `.course-card:last-child { display: none }` hid cards on tablets.
4. **Overflow & Touch Targets:** Prevented horizontal overflow across `320px–1920px+`, kept filter pills horizontally scrollable on mobile, stacked modal action buttons, and raised toast offset above the bottom nav.

## Verification Checklist (Browser DevTools)
Press `F12` → toggle **Device Toolbar (`Ctrl + Shift + M`)** and test at:
- `320px`, `375px`, `430px` (verify zero horizontal scrollbar, bottom nav switches views, search toggle works, AI Tutor input stays reachable)
- `768px`, `1024px` (verify sidebar drawer opens/closes, all 4 course cards render)
- `1366px`, `1920px` (verify crisp alignment and spacing)
